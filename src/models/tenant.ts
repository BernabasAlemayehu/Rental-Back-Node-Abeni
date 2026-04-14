import { DataTypes, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import Contract from "./contract";

class Tenant extends Model<InferAttributes<Tenant, { omit: "Contracts" }>> {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
  nationalIdUrl: string;
  Contracts: Contract[];
  ownerId: number;
}

Tenant.init(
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
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    nationalId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    nationalIdUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    indexes: [{ fields: ["ownerId"] }],
    sequelize,
  },
);

export default Tenant;
