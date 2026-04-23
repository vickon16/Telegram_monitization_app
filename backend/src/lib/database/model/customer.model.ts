import mongoose, { Schema, Document, Model } from "mongoose";
import { ObjectId } from "mongodb";

export interface ICustomer {
  _id: ObjectId;
  name: string;
  anonymous_key: string;
  email: string;
  subscription: ObjectId;
  owner: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// Extend Mongoose's Document and override _id type
interface CustomerModel extends Omit<ICustomer, "_id">, Document {
  _id: ObjectId;
}

const customerSchema: Schema<CustomerModel> = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    anonymous_key: { type: String, required: true, unique: true },
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

export const Customer: Model<CustomerModel> =
  mongoose.models.Customer ||
  mongoose.model<CustomerModel>("Customer", customerSchema);
