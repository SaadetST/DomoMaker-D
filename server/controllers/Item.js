const models = require('../models');
const { Account, Item } = models;

// Renders the main page of the app
const makerPage = (req, res) => {
  return res.render('app');
};

// Creates a new item for the user. 
// Free accounts can only make public items and descriptions up to 100 characters. 
// Premium accounts can make private items and longer descriptions.
const makeItem = async (req, res) => { 
  
  // Empty desc is saved as a dash
  if(!req.body.desc || !req.body.desc.trim()){
    req.body.desc = "-";
  }

  if (!req.body.title || !req.body.creator || !req.body.rating || !req.body.mediaType) {
    return res.status(400).json({ error: 'A title, creator name, and a rating is required!' });
  }

  const rating = req.body.rating;
  if(rating < 0.5 || rating > 5){
    return res.status(400).json({ error: 'Rating must be between 0.5 and 5!' });
  }

  // Check to make sure the media type is correct
  const types = Item.schema.path('mediaType').enumValues;
  if(!types.includes(req.body.mediaType)){
    return res.status(400).json({ error: 'Invalid media type!' });
  }

  // Items are public unless the form explicitly sends false
  const isPublic = req.body.isPublic !== false;

  const itemData = {
    title: req.body.title,
    creator: req.body.creator,
    mediaType: req.body.mediaType,
    rating: req.body.rating,
    desc: req.body.desc,
    isPublic,
    owner: req.session.account._id,
  };

  try {
    const account = await Account.findById(req.session.account._id).select('premium').lean().exec();
    
    if(!account){
      return res.status(404).json({ error: 'Account not found!' });
    }
    
    //Premium Features
    // private items and long descriptions
    // The server enforces these, so the client cannot bypass them
    if (!account.premium && !isPublic){
      return res.status(403).json({ error: 'Private items are a premium feature!' });
    }
    
    if(!account.premium && req.body.desc.length > 100){
      return res.status(403).json({ error: 'Descriptions over 100 characters are a premium feature!' });
    }
    
    const newItem = new Item(itemData);
    await newItem.save();

    return res.status(201).json({ 
      title: newItem.title, 
      creator: newItem.creator, 
      mediaType: newItem.mediaType, 
      rating: newItem.rating, 
      desc: newItem.desc, });
  } catch (err) {
    console.log(err);
    if(err.name === 'ValidationError'){
      return res.status(400).json({ error: 'Invalid item data!' });
    }
    return res.status(500).json({ error: 'An error occured making item!' });
  }
};

// For Library
// Returns every item that belongs to the user, newest first
const getItems = async (req, res) => {
  try{
    const query = {owner: req.session.account._id};
    const docs = await Item.find(query).select('title creator mediaType rating desc isPublic owner createdDate').populate('owner', 'username').lean().exec();

    return res.json({items: docs});
  } catch (err){
    console.log(err);
    return res.status(500).json({error: 'Error retrieving items!'});
  }
};

// Deletes one item if it belongs to the logged in user
const deleteItems = async (req, res) => {
  if(!req.body.id){
    return res.status(400).json({ error: 'An item id is required!' });
  }

  try{
    await Item.deleteOne({
      _id: req.body.id, 
      owner: req.session.account._id});
      
    return res.json({ message: 'Item deleted!' });
  }catch (err){
    console.log(err);
    
    return res.status(500).json({ error: 'Error deleting item!' });
  }
}

// For public feed
// Returns every public item from every user, newest first
const getIsPublic = async (req, res) => {
  try{
    const docs = await Item.find({isPublic: true}).select('title creator mediaType rating desc owner createdDate').populate('owner', 'username').lean().exec();

    return res.json({items: docs});
  } catch (err){
    console.log(err);
    return res.status(500).json({error: 'Error retrieving items!'});
  }
}

module.exports = {
  makerPage,
  makeItem,
  getItems,
  deleteItems,
  getIsPublic,
};