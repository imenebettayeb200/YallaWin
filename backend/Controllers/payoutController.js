const Payout = require("../Models/Payout");
const Setting = require("../Models/Setting");

// All payouts. Optional filter: /api/payouts?orgId=org-follamour
const getPayouts = async (request, response) => {
  const filter = {};
  if (request.query.orgId) filter.orgId = request.query.orgId;
  try {
    const payouts = await Payout.find(filter).sort({ date: -1 });
    if (payouts && payouts.length > 0) {
      response.status(200).json({ payouts: payouts });
    } else {
      response.status(404).json({ msg: "No payouts found" });
    }
  } catch (error) {
    console.error(error);
    response.status(500).json({ msg: "Error on getting payouts" });
  }
};

// An organization requests a payout. Body: { orgId, eventIds, gross }
// The platform fee (5% by default) is taken from the gross amount.
const postPayout = async (request, response) => {
  const payout = request.body;
  try {
    const settings = await Setting.findById("site");
    const feeRate = settings ? settings.platformFeeRate : 0.05;
    const gross = Number(payout.gross);
    const fee = Math.round(gross * feeRate);
    const newPayout = new Payout({
      ...(payout._id ? { _id: payout._id } : {}),
      orgId: payout.orgId,
      eventIds: payout.eventIds,
      gross: gross,
      fee: fee,
      net: gross - fee,
      status: "processing",
    });
    await newPayout.save();
    response
      .status(200)
      .json({ payout: newPayout, msg: "Payout request sent" });
  } catch (error) {
    console.error(error);
    response.status(500).json({ msg: "Error on adding payout" });
  }
};

// Admin: change the status ("paid")
const putPayout = async (req, res) => {
  const id = req.params.id;
  const payout = req.body;
  try {
    await Payout.findByIdAndUpdate(id, payout);
    res.status(200).json({ msg: "update success" });
  } catch (error) {
    res.status(500).json({ msg: "error on updating payout" });
  }
};

module.exports = {
  getPayouts,
  postPayout,
  putPayout,
};
