import { DataTypes, ForeignKey, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import { User } from "./user";

class Staff extends Model<InferAttributes<Staff, { omit: "User" }>> {
  id: number;
  firstName: string;
  middleName: string;
  lastName: string;
  phoneNumber: string;
  UserId: ForeignKey<number>;
  User: User;
  ownerId: number;
}

Staff.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    firstName: {
      type: DataTypes.STRING(125),
      allowNull: false,
    },
    middleName: {
      type: DataTypes.STRING(125),
    },
    lastName: {
      type: DataTypes.STRING(125),
    },
    phoneNumber: {
      type: DataTypes.STRING(125),
    },
    UserId: {
      type: DataTypes.INTEGER,
    },
  },
  { indexes: [{ fields: ["ownerId"] }], sequelize },
);

export { Staff };
