import { DataTypes, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import { Unit } from "./unit";

class Building extends Model<InferAttributes<Building, { omit: "Units" }>> {
  id: number;
  name: string;
  location: string;
  owner: string;
  Units: Unit[];
  ownerId: number;
  picUrl: string;
}

Building.init(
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
    picUrl: {
      type: DataTypes.STRING(125),
    },
    name: {
      type: DataTypes.STRING(125),
      unique: true,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    owner: {
      type: DataTypes.STRING(125),
    },
  },
  { indexes: [{ fields: ["ownerId"] }], sequelize },
);

export { Building };
