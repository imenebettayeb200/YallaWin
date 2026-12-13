const Setting = require("../Models/Setting");

const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findById("site");
    if (!settings) {
      settings = new Setting({ _id: "site" });
      await settings.save();
    }
    res.status(200).json({ settings: settings });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error on getting settings" });
  }
};

// Admin: announcement, fees...
const putSettings = async (req, res) => {
  const settings = req.body;
  try {
    await Setting.findByIdAndUpdate("site", settings, { upsert: true });
    res.status(200).json({ msg: "update success" });
  } catch (error) {
    res.status(500).json({ msg: "error on updating settings" });
  }
};

module.exports = { getSettings, putSettings };
