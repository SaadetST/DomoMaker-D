const models = require('../models');

const { Account, Item } = models;

const loginPage = (req, res) => {
    res.render('login');
}

const logout = (req, res) => {
    req.session.destroy();
    res.redirect('/');
}

const login = (req, res) => {
    const username = `${req.body.username}`;
    const pass = `${req.body.pass}`;

    if (!username || !pass) {
        return res.status(400).json({ error: 'All fields are required!' });
    }

    return Account.authenticate(username, pass, (err, account) => {
        if (err || !account) {
            return res.status(401).json({ error: 'Wrong username or password!' });
        }

        req.session.account = Account.toAPI(account);

        return res.json({ redirect: '/maker' });
    });
};

const signup = async (req, res) => {
    const username = `${req.body.username}`;
    const pass = `${req.body.pass}`;
    const pass2 = `${req.body.pass2}`;

    if (!username || !pass || !pass2) {
        return res.status(400).json({ error: 'All fields are required!' });
    }

    if (pass !== pass2) {
        return res.status(400).json({ error: 'Passwords do not match!' });
    }

    try {
        const hash = await Account.generateHash(pass);
        const newAccount = new Account({ username, password: hash });
        await newAccount.save();
        req.session.account = Account.toAPI(newAccount);
        return res.json({ redirect: '/maker' });
    } catch (err) {
        console.log(err);
        if (err.code === 11000) {
            return res.status(400).json({ error: 'Username already in use!' });
        }
        return res.status(500).json({ error: 'An error occured!' });
    }
};

const changePassword = async (req, res) => {
    const pass = `${req.body.pass}`;
    const pass2 = `${req.body.pass2}`;

    if (!pass || !pass2) {
        return res.status(400).json({ error: 'All fields are required!' });
    }

    if (pass !== pass2) {
        return res.status(400).json({ error: 'Passwords do not match!' });
    }

    try {
        const doc = await Account.findById(req.session.account._id);
        doc.password = await Account.generateHash(pass);
        await doc.save();

        return res.json({ message: 'Password changed!' });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'An error occured!' });
    }
}

const getAccount = async (req, res) => {
    try{
        const doc = await Account.findById(req.session.account._id).select('username premium').lean().exec();

        return res.json({username: doc.username, premium: doc.premium === true});
    } catch (err){
        console.log(err);
        return res.status(500).json({error: 'Error retrieving account!'});
    }
}

const togglePremium = async (req, res) => {
  try{
    const doc = await Account.findById(req.session.account._id);
    doc.premium = !doc.premium;
    await doc.save();

    if(!doc.premium){
      await Item.updateMany({owner: doc._id}, {$set: {isPublic: true}});
    }

    return res.json({premium: doc.premium});
  } catch (err){
    console.log(err);
    return res.status(500).json({error: 'Error updating premium status!'});
  }
}

const notFound = (req, res) => {
    return res.status(404).render('notFound');
};

module.exports = {
    loginPage,
    login,
    logout,
    signup,
    getAccount,
    togglePremium,
    changePassword,
    notFound,
};