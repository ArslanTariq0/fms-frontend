// types/permissions.ts

export interface Role {
  id: number
  name: string
  created_at: string
  updated_at: string
  employee_count: string
  permissions_detail: {
    id: number
    name: string
    codename: string
    content_type: string
  }[]
}


// Complete permissions matching backend TenantPermission model
export const PERMISSIONS = {
  // Employee App Permissions
  VIEW_USER: 'view_employee',
  ADD_USER: 'add_employee',
  CHANGE_USER: 'change_employee',
  CAN_VIEW_DASHBOARD: 'can_view_dashboard',

  // Dynamic Role Permissions
  VIEW_ROLE: 'view_role',
  ADD_ROLE: 'add_role',
  CHANGE_ROLE: 'change_role',

// TEAM Permissions
  VIEW_TEAM: 'view_team',
  ADD_TEAM: 'add_team',
  CHANGE_TEAM: 'change_team',

  // CLIENT Permissions
  VIEW_CLIENT: 'view_client',
  ADD_CLIENT: 'add_client',
  CHANGE_CLIENT: 'change_client',
  
// PROJECT Permissions
  ADD_PROJECT: "add_project",
  CHANGE_PROJECT: "change_project",
  VIEW_PROJECT: "view_project",

  // PROJECT COMMENT Permissions
  ADD_PROJECT_COMMENT: "add_projectcomment",
  CHANGE_PROJECT_COMMENT: "change_projectcomment",
  VIEW_PROJECT_COMMENT: "view_projectcomment",

  // PROJECT DOCUMENT Permissions
  ADD_PROJECT_DOCUMENT: "add_projectdocument",
  CHANGE_PROJECT_DOCUMENT: "change_projectdocument",
  VIEW_PROJECT_DOCUMENT: "view_projectdocument",

  // PROJECT REVISION Permissions
  ADD_PROJECT_REVISION: "add_projectrevision",
  CHANGE_PROJECT_REVISION: "change_projectrevision",
  VIEW_PROJECT_REVISION: "view_projectrevision",

  // PROJECT STATUS HISTORY Permissions
  ADD_PROJECT_STATUS_HISTORY: "add_projectstatushistory",
  CHANGE_PROJECT_STATUS_HISTORY: "change_projectstatushistory",
  VIEW_PROJECT_STATUS_HISTORY: "view_projectstatushistory",

  // REVISION DOCUMENT Permissions
  ADD_REVISION_DOCUMENT: "add_revisiondocument",
  CHANGE_REVISION_DOCUMENT: "change_revisiondocument",
  VIEW_REVISION_DOCUMENT: "view_revisiondocument",

} as const


export type PermissionName = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]
