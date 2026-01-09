const Enquiry = require('../models/Enquiry');
const GroupMembership = require('../models/GroupMembership');

// Create Enquiry
exports.createEnquiry = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Verify or create group membership
    await GroupMembership.updateOne(
      { user: req.user._id, category },
      { $setOnInsert: { user: req.user._id, category } },
      { upsert: true }
    );

    const enquiry = await Enquiry.create({
      title,
      description,
      category,
      createdBy: req.user._id,
    });

    const populatedEnquiry = await Enquiry.findById(enquiry._id).populate(
      'createdBy',
      'username email'
    );

    res.status(201).json({
      message: 'Enquiry created successfully',
      enquiry: populatedEnquiry,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Enquiries
exports.getAllEnquiries = async (req, res) => {
  try {
    const { category } = req.query;
    const query = category ? { category } : {};

    const enquiries = await Enquiry.find(query)
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 });

    res.json({ enquiries });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Enquiry
exports.getEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id).populate(
      'createdBy',
      'username email'
    );

    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }

    res.json({ enquiry });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Enquiry
exports.updateEnquiry = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }

    // Check ownership
    if (enquiry.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this enquiry' });
    }

    enquiry.title = title || enquiry.title;
    enquiry.description = description || enquiry.description;
    enquiry.category = category || enquiry.category;

    await enquiry.save();

    const populatedEnquiry = await Enquiry.findById(enquiry._id).populate(
      'createdBy',
      'username email'
    );

    res.json({
      message: 'Enquiry updated successfully',
      enquiry: populatedEnquiry,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Enquiry
exports.deleteEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }

    // Check ownership
    if (enquiry.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this enquiry' });
    }

    await enquiry.deleteOne();

    res.json({ message: 'Enquiry deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Toggle Like
exports.toggleLike = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });

    const index = enquiry.likes.indexOf(req.user._id);
    if (index === -1) {
      enquiry.likes.push(req.user._id);
    } else {
      enquiry.likes.splice(index, 1);
    }

    await enquiry.save();
    res.json({ likes: enquiry.likes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

