import { DataTypes, InferAttributes, Model } from "sequelize";
import {sequelize} from '../db'
import { UserRole } from "./userRole";
import { RoleClaim } from "./roleClaim";

class Role extends Model<InferAttributes<Role, {omit: 'RoleClaims'}>> {
  id: number;
  name: string;
  isSuper: boolean;
  RoleClaims: RoleClaim[]
}

Role.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    isSuper: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    name: {
      type: DataTypes.STRING(125),
      unique: true,
      allowNull: false,
    },
}, {sequelize})

Role.hasMany(UserRole)
UserRole.belongsTo(Role)

Role.hasMany(RoleClaim)
RoleClaim.belongsTo(Role)

export {
    Role
}