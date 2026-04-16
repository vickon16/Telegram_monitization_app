// import { io } from "../../index.js";
import client from "../../lib/better-auth/db.js";
import { Group } from "../../lib/database/model/group.model.js";
import bot from "../../lib/telegram/config.js";
import { ObjectId, type PushOperator } from "mongodb";

const successResponse = `# 🎉 Group Successfully Registered!

Your group has been successfully registered with **Group Gain**! 🎊  

Now you can manage this group directly on the **Group Gain Platform**.  

## 🛠️ **What You Can Do:**
- Set custom subscription plans.
- Monitor group member activity.
- View revenue reports and more!

🔗 **[Login to Group Gain Platform](https://groupgain.example.com)**  
If you need help, feel free to contact us at [support@example.com](mailto:support@example.com).  

Thank you for choosing **Group Gain**! 🚀
`;

const adminErrorResponse = `# ⚠️ **Action Required: Grant Admin Privileges**

The bot doesn’t have admin privileges in your group. To proceed, please follow these steps:  

## 🛠️ **Steps to Grant Admin Privileges:**
1. Open your Telegram group settings.  
2. Go to **Administrators**.  
3. Add the bot as an administrator.  
4. Make sure to enable the following permissions:
   - Add and remove users.
   - Manage group settings.
   - Pin messages.  

Once the bot has admin privileges, you can continue using the **Group Gain** features.  

❓ Need help? Contact support at [support@example.com](mailto:support@example.com).  
`;

export const assignGroup = () => {
  bot.onText(/\/assign (.+)/, async (msg, match) => {
    const chatId = msg.chat.id; // User's chat ID
    console.log({ match });
    const userId = match?.[1]; // Group ID provided by the user

    try {
      const userInfo = await bot.getMe(); // Get bot details to fetch bot's user ID
      const chatMember = await bot.getChatMember(chatId, userInfo.id);

      if (
        chatMember.status !== "administrator" &&
        chatMember.status !== "creator"
      ) {
        bot.sendMessage(chatId, adminErrorResponse, { parse_mode: "Markdown" });

        return;
      }

      if (
        (msg.chat.type === "group" || msg.chat.type === "supergroup") &&
        userId
      ) {
        const groupId = msg.chat.id; // Group ID
        const groupName = msg.chat.title;

        const isGroupExist = !!(await Group.findOne({ group_id: groupId }));

        if (isGroupExist) {
          bot.sendMessage(
            groupId,
            `Group with Id: ${groupId} and Name: "${groupName}" is already assigned`,
          );

          return;
        }

        const newGroup = await Group.create({
          group_id: groupId,
          name: groupName,
          owner: userId,
        });

        const dbClient = client.db();
        const userCollection = dbClient.collection("user");

        await userCollection.updateOne(
          { _id: new ObjectId(userId) }, // Find the user by ID
          {
            $push: {
              telegram_groups: newGroup._id,
            } as unknown as PushOperator<Document>,
          },
        );

        bot.sendMessage(groupId, successResponse, { parse_mode: "Markdown" });

        // Emit real-time update to connected clients
        // io.to(userId).emit("group-assigned", newGroup);

        return;
      }

      bot.sendMessage(chatId, "Please provide a valid Group User-ID.");
    } catch (error) {
      console.log("Error in assigning group: ", error);

      bot.sendMessage(chatId, `Error: ${error}`);
    }
  });
};
