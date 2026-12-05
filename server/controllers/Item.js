const models = require('../models');

const Item = models.Item;

const makerPage = (req, res) => {
  return res.render('app');
};

const makeItem = async (req, res) => {
  if (!req.body.name || !req.body.age || !req.body.superpower) {
    return res.status(400).json({ error: 'A name, age, and superpower are required!' });
  }

  const itemData = {
    name: req.body.name,
    age: req.body.age,
    superpower: req.body.superpower,
    owner: req.session.account._id,
  };

  try {
    const newItem = new Item(itemData);
    await newItem.save();
    return res.status(201).json({ name: newItem.name, age: newItem.age, superpower: newItem.superpower, });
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
    const docs = await Item.find(query).select('name age superpower').lean().exec();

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

module.exports = {
  makerPage,
  makeItem,
  getItems,
  deleteItems,
};