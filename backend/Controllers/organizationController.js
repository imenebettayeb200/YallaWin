const Organization = require("../Models/Organization");

const getOrganizations = async (request, response) => {
  try {
    const organizations = await Organization.find();
    if (organizations && organizations.length > 0) {
      response.status(200).json({ organizations: organizations });
    } else {
      response.status(404).json({ msg: "No organizations found" });
    }
  } catch (error) {
    console.error(error);
    response.status(500).json({ msg: "Error on getting organizations" });
  }
};

const getOneOrganization = async (req, res) => {
  const id = req.params.id;
  try {
    const foundOrganization = await Organization.findById(id);
    if (foundOrganization) {
      res.status(200).json({ organization: foundOrganization });
    } else {
      res.status(404).json({ msg: "No organization found with the given ID" });
    }
  } catch (error) {
    res.status(500).json({ msg: "Error on retrieving the organization" });
  }
};

// "Apply as an organization": the application starts as "pending"
const postOrganization = async (request, response) => {
  const organization = request.body;
  try {
    const foundOrganization = organization.organizationId
      ? await Organization.findOne({
          organizationId: organization.organizationId,
        })
      : null;
    if (foundOrganization) {
      response.status(400).json({ msg: "Organization already exist" });
    } else {
      const newOrganization = new Organization({
        ...organization,
        status: "pending",
        verified: false,
      });
      await newOrganization.save();
      response.status(200).json({
        organization: newOrganization,
        msg: "Application successfully sent",
      });
    }
  } catch (error) {
    console.error(error);
    response.status(500).json({ msg: "Error on adding organization" });
  }
};

const putOrganization = async (req, res) => {
  const id = req.params.id;
  const organization = req.body;
  try {
    await Organization.findByIdAndUpdate(id, organization);
    res.status(200).json({ msg: "update success" });
  } catch (error) {
    res.status(500).json({ msg: "error on updating organization" });
  }
};

// Admin: approve / reject / suspend an organization
const putOrganizationStatus = async (req, res) => {
  const id = req.params.id;
  const status = req.body.status;
  try {
    const update = { status: status };
    if (status === "approved") {
      update.verified = true;
      update.approvedAt = new Date();
    }
    await Organization.findByIdAndUpdate(id, update);
    res.status(200).json({ msg: "status updated" });
  } catch (error) {
    res.status(500).json({ msg: "error on updating organization status" });
  }
};

const deleteOrganization = async (req, res) => {
  const id = req.params.id;
  try {
    await Organization.findByIdAndDelete(id);
    res.status(200).json({ msg: "delete done" });
  } catch (error) {
    res.status(500).json({ msg: "error on deleting organization" });
  }
};

module.exports = {
  getOrganizations,
  getOneOrganization,
  postOrganization,
  putOrganization,
  putOrganizationStatus,
  deleteOrganization,
};
