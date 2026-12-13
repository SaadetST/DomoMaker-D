const helper = require('./helper.js');
const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');

const handleItem = (e, onItemAdded) => {
    e.preventDefault();
    helper.hideError();

    const title = e.target.querySelector('#itemTitle').value;
    const creator = e.target.querySelector('#itemCreator').value;
    const mediaType = e.target.querySelector('#itemMediaType').value;
    const rating = e.target.querySelector('#itemRating').value;
    const desc = e.target.querySelector('#itemDesc').value;
    const isPublic = e.target.querySelector('#itemPublic').checked;

    const form = e.target;

    if(!title ) {
        helper.handleError('A title required!');
        return false;
    }else if(!creator){
        helper.handleError('Creator name required!');
        return false;
    }else if(!rating){
        helper.handleError('A rating is required!');
        return false;
    }
    
    helper.sendPost(e.target.action, {title, creator, mediaType, rating, desc, isPublic}, onItemAdded);
    form.reset();
    
    return false;
}

const handleDelete = (id, onItemDeleted) => {
    helper.sendPost('/deleteItem', { id }, onItemDeleted);
    helper.hideError();
}

const ItemForm = (props) => {
    return(
        <form id="itemForm"
            onSubmit={(e) => handleItem(e, props.triggerReload)}
            name="itemForm"
            action="/maker"
            method="POST"
            className="itemForm"
        >
            <label htmlFor="title">Title: </label>
            <input id="itemTitle" type="text" name="title" placeholder="Item title" />

            <label htmlFor="creator">Creator: </label>
            <input id="itemCreator" type="text" name="creator" placeholder="Creator"/>
            
            <label htmlFor="itemMediaType">Type: </label>
            <select id="itemMediaType" name="mediaType">
                <option value="Movie">Movie</option>
                <option value="Show">Show</option>
                <option value="Book">Book</option>
                <option value="Comic">Comic</option>
                <option value="Video">Video</option>
                <option value="Game">Game</option>
                <option value="Podcast">Podcast</option>
                <option value="Music">Music</option>
                <option value="Other">Other</option>
            </select>

            <label htmlFor="rating">Rating: </label>
            <input id="itemRating" type="number" min="0.5" max="5" step="0.5" name="rating" />
            
            <label htmlFor="desc">Description: </label>
            <input id="itemDesc" type="text" name="desc" placeholder="Item Description" />

            <label htmlFor="itemPublic">Public: </label>
            <input id="itemPublic" type="checkbox" name="isPublic" defaultChecked />
            
            <input className="makeItemSubmit" type="submit" value="Make Item" />
        </form>
    );
};

const ItemList = (props) => {
    const [items, setItems] = useState(props.items);

    useEffect(() => {
        const loadItemsFromServer = async () => {
            const response = await fetch('/getItems');
            const data = await response.json();
            setItems(data.items);
        };
        loadItemsFromServer();
    }, [props.reloadItems]);

    if(items.length === 0) {
        return (
            <div className="itemList">
                <h3 className="emptyItem">No Items Yet!</h3>
            </div>
        );
    }

    const itemNodes = items.map(item => {
                
        let visibilityText = 'Private';
        
        if(item.isPublic) {
            visibilityText = 'Public';
        }

        return (
            <div key={item.id} className="item">
                <img src="/assets/img/media.png" alt="item face" className="itemFace" />
                <h3 className="itemTitle">Title: {item.title}</h3>
                <h3 className="itemCreator">Creator: {item.creator}</h3>
                <h3 className="itemMediaType">Type: {item.mediaType}</h3>
                <h3 className="itemRating">Rating: {item.rating}</h3>
                <h3 className="itemDesc">Description: {item.desc}</h3>
                <h3 className="itemDate">Added: {item.createdDate.slice(0, 10)}</h3>
                <h3 className="itemVisibility">Visibility: {visibilityText}</h3>
                <button className="itemDelete" 
                    onClick ={() => handleDelete(item._id, props.triggerReload)}
                    >DELETE</button>
                
            </div>
        );
    });

    return (
        <div className="itemList">
            {itemNodes}
        </div>
    );
};

const NavBar = (props) => {
    return (
        <div className="viewNav">
            <button className="viewButton" onClick={() => props.setView('library')}>Library</button>
            <button className="viewButton" onClick={() => props.setView('feed')}>Public Feed</button>
            <button className="viewButton" onClick={() => props.setView('account')}>Account</button>
        </div>
    );
};

const PublicFeed = (props) => {
    const [items, setItems] = useState([]);

    useEffect(() => {
        const loadItemsFromServer = async () => {
            const response = await fetch('/getPublicItems');
            const data = await response.json();
            setItems(data.items);
        };
        loadItemsFromServer();
    }, [props.reloadItems]);

    if(items.length === 0) {
        return (
            <div className="itemList">
                <h3 className="emptyItem">No Public Items Yet!</h3>
            </div>
        );
    }

    const itemNodes = items.map(item => {
        return (
            <div key={item.id} className="item">
                <img src="/assets/img/media.png" alt="item face" className="itemFace" />
                <h3 className="itemTitle">Title: {item.title}</h3>
                <h3 className="itemCreator">Creator: {item.creator}</h3>
                <h3 className="itemMediaType">Type: {item.mediaType}</h3>
                <h3 className="itemRating">Rating: {item.rating}</h3>
                <h3 className="itemDesc">Description: {item.desc}</h3>
                <h3 className="itemOwner">Rated by: {item.owner?.username}</h3>
            </div>
        );
    });

    return (
        <div className="itemList">
            {itemNodes}
        </div>
    );
}

const ChangePassword = () => {
    const handleChange = (e) => {
        e.preventDefault();
        helper.hideError();

        const pass = e.target.querySelector('#newPass').value;
        const pass2 = e.target.querySelector('#newPass2').value;

        if(!pass || !pass2) {
            helper.handleError('All fields are required');
            return false;
        }

        helper.sendPost('/changePassword', {pass, pass2}, (result) => {
            if(result.message) {
                helper.handleError(result.message);
                e.target.reset();
            }
        });
        return false;
    };

    return (
        <form id="passwordForm" onSubmit={handleChange} className="passwordForm">
            <label htmlFor="newPass">New Password: </label>
            <input id="newPass" type="password" name="pass" />
            <label htmlFor="newPass2">Retype: </label>
            <input id="newPass2" type="password" name="pass2" />
            <input className="makeItemSubmit" type="submit" value="Submit" />
        </form>
    );
};

const Account = (props) => {
    const [account, setAccount] = useState({username: '', premium: false});
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        const loadAccount = async () => {
            const response = await fetch('/getAccount');
            const data = await response.json();
            setAccount({username: data.username || '', premium: !!data.premium});
        };
        loadAccount();
    }, []);

    const handleToggle = () => {
        helper.sendPost('/togglePremium', {}, (result) => {
            setAccount({...account, premium: result.premium});
        });
    };

    let planText = 'Free';
    let buttonText = 'Upgrade to Premium';
    if(account.premium) {
        planText = 'Premium';
        buttonText = 'Switch to Free';
    }

    let passwordButtonText = 'Change Password';
    if(showPassword) {
        passwordButtonText = 'Hide Change Password';
    }

    return (
        <div className="accountPanel">
            <h3>Username: {account.username}</h3>
            <h3>Plan: {planText}</h3>
            <button className="viewButton" onClick={handleToggle}>{buttonText}</button>
            <h3>Change Password:</h3>
            <button className="viewButton" onClick={() => setShowPassword(!showPassword)}>{passwordButtonText}</button>
            {showPassword && <ChangePassword />}
        </div>
    );
}

const App = () => {
    const [reloadItems, setReloadItems] = useState(false);
    const [view, setView] = useState('library');

    return (
        <div>
            <NavBar setView={setView} />
            {view === 'library' &&
                <div>
                    <div id="makeItem">
                        <ItemForm triggerReload={() => setReloadItems(!reloadItems)} />
                    </div>
                    <div id="items">
                        <ItemList 
                        items={[]} reloadItems={reloadItems} 
                        triggerReload={() => setReloadItems(!reloadItems)}/>
                    </div>
                </div>
            }
            {view === 'feed' &&
                <div id="items">
                    <PublicFeed />
                </div>
            }
            {view === 'account' &&
                <Account />
            }

        </div>
    );
};

const init = () => {
    const root = createRoot(document.getElementById('app'));
    root.render( <App /> );
};

window.onload = init;