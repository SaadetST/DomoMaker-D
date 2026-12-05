const mongoose = require('mongoose');
const _ = require('underscore');

const setName = (name) => _.escape(name).trim();
const setSuperpower = (superpower) => _.escape(superpower).trim();

const ItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    set: setName,
  },
  age: {
    type: Number,
    min: 0,
    required: true,
  },
  superpower: {
    type: String,
    required: true,
    trim: true,
    set: setSuperpower,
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
  name: doc.name,
  age: doc.age,
  superpower: doc.superpower,
});

const ItemModel = mongoose.model('Item', ItemSchema);
module.exports = ItemModel;