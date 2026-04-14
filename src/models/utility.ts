import { DataTypes, ForeignKey, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import { Unit } from "./unit";

class Utility extends Model<InferAttributes<Utility, { omit: "Unit" }>> {
  id: number;
  type: string;
  amount: number;
  reading: number;
  unitId: ForeignKey<number>;
  Unit: Unit;
}

Utility.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    amount: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    reading: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    unitId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
  },
);

Unit.hasMany(Utility)
Utility.belongsTo(Unit)

export default Utility;
