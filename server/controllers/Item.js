const models = require('../models');
const Account = models.Account;

const Item = models.Item;

const makerPage = (req, res) => {
  return res.render('app');
};

const makeItem = async (req, res) => {
  if (!req.body.title || !req.body.rating || !req.body.desc) {
    return res.status(400).json({ error: 'A title, rating, and desc are required!' });
  }

  const isPublic = req.body.isPublic !== false;

  const itemData = {
    title: req.body.title,
    rating: req.body.rating,
    desc: req.body.desc,
    isPublic,
    owner: req.session.account._id,
  };

  try {
    const account = await Account.findById(req.session.account._id).select('premium').lean().exec();
    
    //Premium Features
    if (!account.premium && !isPublic){
      return res.status(403).json({ error: 'Private items are a premium feature!' });
    }
    
    if(!account.premium && !req.body.desc.length > 100){
      return res.status(403).json({ error: 'Descriptions over 100 characters are a premium feature!' });
    }
    
    const newItem = new Item(itemData);
    await newItem.save();

    return res.status(201).json({ title: newItem.title, rating: newItem.rating, desc: newItem.desc, });
  } catch (err) {
    console.log(err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Item already exists!' });
    }
    return res.status(500).json({ error: 'An error occured making item!' });
  }
};

const getItems = async (req, res) => {
  try{
    const query = {owner: req.session.account._id};
    const docs = await Item.find(query).select('title rating desc isPublic owner createdDate').populate('owner', 'username').lean().exec();

    return res.json({items: docs});
  } catch (err){
    console.log(err);
    return res.status(500).json({error: 'Error retrieving items!'});
  }
};

const deleteItems = async (req, res) => {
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

const getIsPublic = async (req, res) => {
  try{
    const docs = await Item.find({isPublic: true}).select('title rating desc owner createdDate').populate('owner', 'username').lean().exec();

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