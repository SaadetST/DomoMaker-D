const controllers = require('./controllers');
const mid = require('./middleware');

const router = (app) => {
  app.get('/getItems', mid.requiresLogin, controllers.Item.getItems);
  app.post('/deleteItem', mid.requiresLogin, controllers.Item.deleteItems);
  
  app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
  app.post('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.login);

  app.post('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signup);

  app.get('/logout', mid.requiresLogin, controllers.Account.logout);

  app.get('/maker', mid.requiresLogin, controllers.Item.makerPage);
  app.post('/maker', mid.requiresLogin, controllers.Item.makeItem);

  app.get('/', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
};

module.exports = router;