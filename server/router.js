const controllers = require('./controllers');
const mid = require('./middleware');

const router = (app) => {
  app.get('/getItems', mid.requiresLogin, controllers.Item.getItems);
  app.post('/deleteItem', mid.requiresLogin, controllers.Item.deleteItems);
  
  app.get('/getPublicItems', mid.requiresLogin, controllers.Item.getIsPublic);
  app.get('/getAccount', mid.requiresLogin, controllers.Account.getAccount);
  app.post('/togglePremium', mid.requiresLogin, controllers.Account.togglePremium);
  app.post('/changePassword', mid.requiresLogin, controllers.Account.changePassword);

  app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
  app.post('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.login);

  app.post('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signup);

  app.get('/logout', mid.requiresLogin, controllers.Account.logout);

  app.get('/maker', mid.requiresLogin, controllers.Item.makerPage);
  app.post('/maker', mid.requiresLogin, controllers.Item.makeItem);

  app.get('/', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);

  app.use(controllers.Account.notFound);
};

module.exports = router;