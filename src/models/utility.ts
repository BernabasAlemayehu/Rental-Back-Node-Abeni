import { DataTypes, ForeignKey, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import { Unit } from "./unit";
import Payment from "./payment";

class Utility extends Model<InferAttributes<Utility, { omit: "Unit" | "Payment" }>> {
  id: number;
  type: string; // 'Water', 'Electricity', 'Internet'
  previousReading: number;
  currentReading: number;
  rate: number;
  amount: number;
  month: number;
  year: number;
  status: string; // 'Billed', 'Paid'
  unitId: ForeignKey<number>;
  Unit: Unit;
  paymentId: ForeignKey<number>;
  Payment: Payment;
  ownerId: number;
}

Utility.init(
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
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    previousReading: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0,
    },
    currentReading: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    rate: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    amount: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    month: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'Billed',
    },
    unitId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    paymentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    indexes: [{ fields: ["ownerId", "unitId", "month", "year"] }],
    sequelize,
  },
);

Unit.hasMany(Utility);
Utility.belongsTo(Unit);

Payment.hasOne(Utility);
Utility.belongsTo(Payment);

export default Utility;
