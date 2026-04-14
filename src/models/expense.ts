import { DataTypes, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import { Building } from "./building";

class Expense extends Model<InferAttributes<Expense, { omit: "Building" }>> {
  id: number;
  type: string; // 'Maintenance', 'Security', 'Cleaning', 'Other'
  amount: number;
  description: string;
  date: Date;
  buildingId: number;
  Building: Building;
  ownerId: number;
}

Expense.init(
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
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    amount: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    buildingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    indexes: [{ fields: ["ownerId", "buildingId", "date"] }],
    sequelize,
  },
);

Building.hasMany(Expense);
Expense.belongsTo(Building);

export default Expense;
