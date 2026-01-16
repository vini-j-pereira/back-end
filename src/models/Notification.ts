import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface NotificationAttributes {
  id: string;
  professional_id: string;
  service_request_id: string;
  message: string;
  is_read: boolean;
  created_at: Date;
  updated_at: Date;
}

interface NotificationCreationAttributes extends Optional<NotificationAttributes, 'id' | 'is_read' | 'created_at' | 'updated_at'> {}

class Notification extends Model<NotificationAttributes, NotificationCreationAttributes> implements NotificationAttributes {
  public id!: string;
  public professional_id!: string;
  public service_request_id!: string;
  public message!: string;
  public is_read!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  public readonly professional?: any;
  public readonly service_request?: any;
}

Notification.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    professional_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'professionals',
        key: 'id',
      },
    },
    service_request_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'service_requests',
        key: 'id',
      },
    },
    message: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    is_read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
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
    tableName: 'notifications',
    timestamps: true,
    underscored: true,
  }
);

export default Notification;