// Available user roles in UniServe
export const USER_ROLES = {

    STUDENT: "STUDENT",

    ACADEMIC_STAFF: "ACADEMIC_STAFF",

    ADMIN_OFFICER: "ADMIN_OFFICER",

    MAINTENANCE_PERSONNEL: "MAINTENANCE_PERSONNEL",

    UNIVERSITY_MANAGEMENT: "UNIVERSITY_MANAGEMENT",

    SYSTEM_ADMIN: "SYSTEM_ADMIN"

};


// All supported roles as an array
export const ALL_USER_ROLES = Object.values(USER_ROLES);


// Roles allowed to manage users
export const USER_MANAGEMENT_ROLES = [

    USER_ROLES.SYSTEM_ADMIN

];


// Roles allowed to manage general system operations
export const ADMIN_ROLES = [

    USER_ROLES.ADMIN_OFFICER,

    USER_ROLES.UNIVERSITY_MANAGEMENT,

    USER_ROLES.SYSTEM_ADMIN

];