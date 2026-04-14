import { DataTypes, ForeignKey, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";

class Subscription extends Model<InferAttributes<Subscription, {}>> {
  id: number;
  ownerId: ForeignKey<number>;
  plan: string;
  startDate: Date;
  endDate: Date;
  status: string;
}

Subscription.init(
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
    plan: {
      type: DataTypes.STRING(125),
      allowNull: false,
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING(125),
      allowNull: false,
    },
  },
  { sequelize },
);

export { Subscription };
