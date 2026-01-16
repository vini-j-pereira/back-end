import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

export enum UserType {
  CLIENT = 'client',
  PROFESSIONAL = 'professional',
}

interface UserAttributes {
  id: string;
  email: string;
  password_hash: string;
  user_type: UserType;
  full_name: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

interface UserCreationAttributes
  extends Optional<
    UserAttributes,
    'id' | 'is_active' | 'created_at' | 'updated_at'
  > {}

class User extends Model<UserAttributes, UserCreationAttributes> {
  declare id: string;
  declare email: string;
  declare password_hash: string;
  declare user_type: UserType;
  declare full_name: string;
  declare phone: string;
  declare address?: string;
  declare city?: string;
  declare state?: string;
  declare postal_code?: string;
  declare is_active: boolean;

  declare readonly created_at: Date;
  declare readonly updated_at: Date;

  declare readonly professional?: any;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    user_type: {
      type: DataTypes.ENUM(...Object.values(UserType)),
      allowNull: false,
    },
    full_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    address: DataTypes.STRING(255),
    city: DataTypes.STRING(100),
    state: DataTypes.STRING(50),
    postal_code: DataTypes.STRING(20),
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'users',
    timestamps: true,
    underscored: true,
  }
);

export default User;
