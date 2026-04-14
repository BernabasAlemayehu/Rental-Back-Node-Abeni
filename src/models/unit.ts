import { DataTypes, ForeignKey, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import { Building } from "./building";
import Contract from "./contract";

class Unit extends Model<InferAttributes<Unit, { omit: "Building" | "Contracts" }>> {
  id: number;
  name: string;
  buildingId: ForeignKey<number>;
  Building: Building;
  type: string;
  pricePerSquareMeter: number;
  status: string;
  squareMeter: number;
  Contracts: Contract[];
  picUrl: string;
}

Unit.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(125),
      allowNull: false,
    },
    picUrl: {
      type: DataTypes.STRING(125),
    },
    buildingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    type: {
      type: DataTypes.STRING(125),
      allowNull: false,
    },
    pricePerSquareMeter: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING(125),
      allowNull: false,
    },
    squareMeter: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  { sequelize },
);

Building.hasMany(Unit);
Unit.belongsTo(Building);

export { Unit };
