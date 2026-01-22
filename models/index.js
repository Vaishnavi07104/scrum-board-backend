const sequelize = require('../config/database');
const User = require('./User');
const Project = require('./Project');
const ProjectMember = require('./ProjectMember');
const Epic = require('./Epic');
const UserStory = require('./UserStory');

// Associations

// User <-> Project (Ownership)
User.hasMany(Project, { foreignKey: 'owner_id', as: 'ownedProjects' });
Project.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// User <-> Project (Membership)
User.belongsToMany(Project, { through: ProjectMember, foreignKey: 'user_id', as: 'memberProjects' });
Project.belongsToMany(User, { through: ProjectMember, foreignKey: 'project_id', as: 'members' });

// Project <-> Epic
Project.hasMany(Epic, { foreignKey: 'project_id', as: 'epics' });
Epic.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

// Epic <-> UserStory
Epic.hasMany(UserStory, { foreignKey: 'epic_id', as: 'stories' });
UserStory.belongsTo(Epic, { foreignKey: 'epic_id', as: 'epic' });

// UserStory <-> User (Assignee)
User.hasMany(UserStory, { foreignKey: 'assignee_id', as: 'assignedStories' });
UserStory.belongsTo(User, { foreignKey: 'assignee_id', as: 'assignee' });

// Creator of Epic
User.hasMany(Epic, { foreignKey: 'created_by', as: 'createdEpics' });
Epic.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

module.exports = {
    sequelize,
    User,
    Project,
    ProjectMember,
    Epic,
    UserStory,
};
