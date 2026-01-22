const User = require('./User');
const Project = require('./Project');
const ProjectMember = require('./ProjectMember');
const Epic = require('./Epic');
const UserStory = require('./UserStory');

// In MongoDB with Mongoose, relationships are handled via refs and population
// No explicit associations needed like in Sequelize

module.exports = {
    User,
    Project,
    ProjectMember,
    Epic,
    UserStory,
};
