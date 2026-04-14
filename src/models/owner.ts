import { DataTypes, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import { User } from "./user";

class Owner extends Model<InferAttributes<Owner, {omit: "Users"}>> {
  id: number;
  meleyo: string;
  name: string;
  picUrl: string;
  Users: User[]
}

Owner.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    meleyo: {
      type: DataTypes.STRING(125),
      allowNull: false,
      unique: true
    },
    name: {
      type: DataTypes.STRING(125),
      allowNull: false,
    },
    picUrl: {
      type: DataTypes.STRING(125),
    },
  },
  { sequelize },
);

Owner.hasMany(User)
User.belongsTo(Owner)

export { Owner };
