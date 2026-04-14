import { DataTypes, ForeignKey, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import Contract from "./contract";

class Payment extends Model<InferAttributes<Payment, { omit: "Contract" }>> {
  id: number;
  contractId: ForeignKey<number>;
  Contract: Contract;
  amount: number;
  dueDate: Date;
  paidDate: Date;
  status: string; // 'Unpaid', 'Paid', 'Late', 'Partial'
  type: string; // 'Rent', 'Utility', 'Deposit', 'LateFee'
  invoiceUrl: string;
  referenceNumber: string;
  ownerId: number;
}

Payment.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    contractId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    amount: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    paidDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'Unpaid',
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'Rent',
    },
    invoiceUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    referenceNumber: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
  },
  {
    indexes: [{ fields: ["ownerId", "contractId"] }],
    sequelize,
  },
);

Contract.hasMany(Payment);
Payment.belongsTo(Contract);

export default Payment;
