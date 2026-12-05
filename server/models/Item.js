const mongoose = require('mongoose');
const _ = require('underscore');

const setTitle = (title) => _.escape(title).trim();
const setDesc = (desc) => _.escape(desc).trim();


const ItemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    set: setTitle,
  },
  rating: {
    type: Number,
    min: 0,
    required: true,
  },
  desc: {
    type: String,
    required: true,
    trim: true,
    set: setDesc,
  },
    isPublic: {
    type: Boolean,
    default: true,
  },
  owner: {
    type: mongoose.Schema.ObjectId,
    required: true,
    ref: 'Account',
  },
  createdDate: {
    type: Date,
    default: Date.now,
  },
});

ItemSchema.statics.toAPI = (doc) => ({
  title: doc.title,
  rating: doc.rating,
  desc: doc.desc,
  owner: doc.owner,
  isPublic: doc.isPublic,
});

const ItemModel = mongoose.model('Item', ItemSchema);
module.exports = ItemModel;