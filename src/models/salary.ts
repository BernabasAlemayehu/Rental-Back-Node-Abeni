import { DataTypes, ForeignKey, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import { Staff } from "./staff";

class Salary extends Model<InferAttributes<Salary, { omit: "Staff" }>> {
  id: number;
  staffId: ForeignKey<number>;
  Staff: Staff;
  amount: number;
  month: number;
  year: number;
  paidDate: Date;
  status: string; // 'Pending', 'Paid'
  ownerId: number;
}

Salary.init(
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
    staffId: {
      type: DataTypes.INTEGER,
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
    paidDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'Pending',
    },
  },
  {
    indexes: [{ fields: ["ownerId", "staffId", "year", "month"] }],
    sequelize,
  },
);

Staff.hasMany(Salary);
Salary.belongsTo(Staff);

export default Salary;
