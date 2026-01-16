import User, { UserType } from './User.js';
import Professional, { DocumentType } from './Professional.js';
import Category from './Category.js';
import Service, { PriceType } from './Service.js';
import ServiceRequest, { ServiceRequestStatus } from './ServiceRequest.js';
import Notification from './Notification.js';

// User -> Professional (One-to-One)
User.hasOne(Professional, { 
  foreignKey: 'user_id', 
  as: 'professional',
  onDelete: 'CASCADE'
});
Professional.belongsTo(User, { 
  foreignKey: 'user_id', 
  as: 'user',
  onDelete: 'CASCADE'
});

// Professional -> Service (One-to-Many)
Professional.hasMany(Service, { 
  foreignKey: 'professional_id', 
  as: 'services',
  onDelete: 'CASCADE'
});
Service.belongsTo(Professional, { 
  foreignKey: 'professional_id', 
  as: 'professional',
  onDelete: 'CASCADE'
});

// Category -> Service (One-to-Many)
Category.hasMany(Service, { 
  foreignKey: 'category_id', 
  as: 'services' 
});
Service.belongsTo(Category, { 
  foreignKey: 'category_id', 
  as: 'category' 
});

// User (Client) -> ServiceRequest (One-to-Many)
User.hasMany(ServiceRequest, { 
  foreignKey: 'client_id', 
  as: 'service_requests',
  onDelete: 'CASCADE'
});
ServiceRequest.belongsTo(User, { 
  foreignKey: 'client_id', 
  as: 'client',
  onDelete: 'CASCADE'
});

// Category -> ServiceRequest (One-to-Many)
Category.hasMany(ServiceRequest, { 
  foreignKey: 'category_id', 
  as: 'service_requests' 
});
ServiceRequest.belongsTo(Category, { 
  foreignKey: 'category_id', 
  as: 'category' 
});

// Professional -> ServiceRequest (Many-to-One for accepted requests)
Professional.hasMany(ServiceRequest, { 
  foreignKey: 'accepted_professional_id', 
  as: 'accepted_requests',
  constraints: false
});
ServiceRequest.belongsTo(Professional, { 
  foreignKey: 'accepted_professional_id', 
  as: 'accepted_professional',
  constraints: false
});

// Professional -> Notification (One-to-Many)
Professional.hasMany(Notification, { 
  foreignKey: 'professional_id', 
  as: 'notifications',
  onDelete: 'CASCADE'
});
Notification.belongsTo(Professional, { 
  foreignKey: 'professional_id', 
  as: 'professional',
  onDelete: 'CASCADE'
});

// ServiceRequest -> Notification (One-to-Many)
ServiceRequest.hasMany(Notification, { 
  foreignKey: 'service_request_id', 
  as: 'notifications',
  onDelete: 'CASCADE'
});
Notification.belongsTo(ServiceRequest, { 
  foreignKey: 'service_request_id', 
  as: 'service_request',
  onDelete: 'CASCADE'
});

// Exportar todos os modelos
export {
  User,
  UserType,
  Professional,
  DocumentType,
  Category,
  Service,
  PriceType,
  ServiceRequest,
  ServiceRequestStatus,
  Notification,
};