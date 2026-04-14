import { DataTypes, ForeignKey, InferAttributes, Model } from "sequelize";
import {sequelize} from '../db'
import { Role } from "./role";

class UserRole extends Model<InferAttributes<UserRole, {omit: 'Role'}>> {
  RoleId: ForeignKey<number>;
  UserId: ForeignKey<number>;
  Role: Role
}

UserRole.init({
    RoleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
},{sequelize})

export {
    UserRole
}