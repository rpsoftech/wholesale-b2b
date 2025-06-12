import { RoleService } from "../../services/roleServices/roleServices.js";
import { responseHelper } from "../../utils/responseHelper.js";

const roleController = {
  async createRole(req, res) {
    const { name, description } = req.body;
    if (!name)
      return res.status(400).json({ message: "Role name is required" });

    try {
      const role = await RoleService.createRole(name, description);
      res.status(201).json(role);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  async getAllRoles(req, res) {
    try {
      const roles = await RoleService.getAllRoles();
      res.json(roles);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  //fetch role by id..................................................

  async getRoleById(req, res) {
    try {
      const roles = await RoleService.getRoleById(req.params.id);
      responseHelper(res, "Role Updated Successfully", 200, roles);
    } catch (error) {
      responseHelper(res, error.message, 200);
    }
  },

  async assignPermissionsToRole(req, res) {
    const { roleId } = req.params;
    const { permissionIds } = req.body;
    if (!Array.isArray(permissionIds))
      return res
        .status(400)
        .json({ message: "permissionIds must be an array" });

    try {
      const result = await RoleService.assignPermissions(roleId, permissionIds);
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
  //update role.......................................
  async updateRole(req, res) {
    const { id, name, description } = req.body;
    try {
      if (!id || !name) {
        return responseHelper(res, "Role ID and name are required", 400);
      }

      const roleUpdate = await RoleService.updateRole(req.body);
      responseHelper(res, "Role Updated Successfully", 200, roleUpdate);
    } catch (error) {
      responseHelper(res, error.message, 200);
    }
  },

  async deleteRole(req, res) {
    try {
      const roleDelete = await RoleService.deleteRole(req.params.id);
      responseHelper(res, "Role Deleted Successfully", 200, roleDelete);
    } catch (error) {
      responseHelper(res, error.message, 200);
    }
  },
};

export default roleController;
