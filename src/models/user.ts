import {
  DataTypes,
  ForeignKey,
  InferAttributes,
  Model,
  NonAttribute,
} from "sequelize";
import { sequelize } from "../db";
import { UserRole } from "./userRole";
import { Staff } from "./staff";
import { Owner } from "./owner";

class User extends Model<
  InferAttributes<User, { omit: "UserRoles" | "Owner" }>
> {
  id: number;
  userName: string;
  email: string;
  emailConfirmed: boolean;
  phoneNumber: string;
  phoneNumberConfirmed: boolean;
  password: string;
  lockOutEnabled: boolean;
  lockOutEnd: Date;
  UserRoles: UserRole[];
  Staff: NonAttribute<Staff>;
  ownerId: ForeignKey<number>;
  Owner: Owner;
}

User.init(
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
    userName: {
      type: DataTypes.STRING(125),
      unique: true,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(125),
      unique: true,
      allowNull: false,
    },
    emailConfirmed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    phoneNumber: {
      type: DataTypes.STRING(125),
      unique: true,
    },
    phoneNumberConfirmed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    password: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    lockOutEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    lockOutEnd: {
      type: DataTypes.DATE,
    },
  },
  { sequelize },
);

User.hasMany(UserRole);
UserRole.belongsTo(User);
User.hasOne(Staff);
Staff.belongsTo(User);

export { User };
