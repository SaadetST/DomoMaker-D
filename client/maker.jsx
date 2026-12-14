const helper = require('./helper.js');
const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');
const { createPortal } = require('react-dom');

// Validates the new item form and sends it to server
const handleItem = (e, onItemAdded) => {
    e.preventDefault();
    helper.hideError();

    // Read the values from the form fields
    const title = e.target.querySelector('#itemTitle').value;
    const creator = e.target.querySelector('#itemCreator').value;
    const mediaType = e.target.querySelector('#itemMediaType').value;
    const rating = e.target.querySelector('#itemRating').value;
    const desc = e.target.querySelector('#itemDesc').value;
    const isPublic = e.target.querySelector('#itemPublic').checked;

    const form = e.target;

    if(!title ) {
        helper.handleError('A title is required!');
        return false;
    }else if(!creator){
        helper.handleError('Creator name is required!');
        return false;
    }else if(!rating){
        helper.handleError('A rating is required!');
        return false;
    }
    
    // Clears form only when user successfully inputs
    helper.sendPost(e.target.action, {title, creator, mediaType, rating, desc, isPublic}, (result) => {
        if(!result.error){
            form.reset();
        }
        onItemAdded(result);
    });
    
    return false;
}

// Sends a request to delete the item with the given id
const handleDelete = (id, onItemDeleted) => {
    helper.sendPost('/deleteItem', { id }, onItemDeleted);
    helper.hideError();
}

// The form for adding a new item to the library
const ItemForm = (props) => {
    return(
        <form id="itemForm"
            onSubmit={(e) => handleItem(e, props.triggerReload)}
            name="itemForm"
            action="/maker"
            method="POST"
            className="itemForm"
        >
            <div className="formField">
                <label htmlFor="itemTitle">Title: </label>
                <input id="itemTitle" type="text" name="title" placeholder="Item title" />
            </div>

            <div className="formField">
                <label htmlFor="itemCreator">Creator: </label>
                <input id="itemCreator" type="text" name="creator" placeholder="Creator"/>
            </div>

            <div className="formField">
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
            </div>

            <div className="formField">
                <label htmlFor="itemRating">Rating: </label>
                <input id="itemRating" type="number" min="0.5" max="5" step="0.5" name="rating" />
            </div>

            <div className="formField">
                <label htmlFor="itemDesc">Description: </label>
                <input id="itemDesc" type="text" name="desc" placeholder="Item Description" />
            </div>

            <div className="formField">
                <label htmlFor="itemPublic">Public: </label>
                <input id="itemPublic" type="checkbox" name="isPublic" defaultChecked />
            </div>

            <input className="makeItemSubmit" type="submit" value="Add Media" />
        </form>
    );
};

// Loads the logged in user's items from the server and shows them as cards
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
        
        // Show the word instead of true or false
        let visibilityText = 'Private';
        if(item.isPublic) {
            visibilityText = 'Public';
        }

        return (
            <div key={item._id} className="item">
                <h1 className="itemTitle">{item.title}</h1>
                <h3 className="itemCreator">{item.creator}</h3>
                <p className="itemMediaType">Type: {item.mediaType}</p>
                <p className="itemRating">Rating: {item.rating}/5</p>
                <p className="itemDesc">Notes: {item.desc}</p>
                <p className="itemVisibility">Visibility: {visibilityText}</p>
                <p className="itemDate">{item.createdDate.slice(0, 10)}</p>
                <button className="itemDelete" 
                    onClick ={() => handleDelete(item._id, props.triggerReload)}
                    >Delete</button>
                
            </div>
        );
    });

    return (
        <div className="itemList">
            {itemNodes}
        </div>
    );
};

// The Library, Public Feed, Account and Log Out buttons in the banner
const NavBar = (props) => {
    return (
        <div className="viewNav">
            <button className="viewButton" onClick={() => props.setView('library')}>Library</button>
            <button className="viewButton" onClick={() => props.setView('feed')}>Public Feed</button>
            <button className="viewButton" onClick={() => props.setView('account')}>Account</button>
            <a className="viewButton" href="/logout">Log Out</a>
        </div>
    );
};

// Loads every public item from every user and shows them as cards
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
            <div key={item._id} className="item">
                <h1 className="itemTitle">{item.title}</h1>
                <h3 className="itemCreator">{item.creator}</h3>
                <p className="itemMediaType">Type: {item.mediaType}</p>
                <p className="itemRating">Rating: {item.rating}/5</p>
                <p className="itemDesc">Notes: {item.desc}</p>
                <div className="itemMeta">
                    <p className="itemOwner">                    
                        <img className="userIcon" src="/assets/img/user.png" alt="" />
                        {item.owner?.username}
                    </p>
                    <p className="itemDate">{item.createdDate.slice(0, 10)}</p>
                </div>
            </div>
        );
    });

    return (
        <div className="itemList">
            {itemNodes}
        </div>
    );
}

// Form that changes the password of the logged in user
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
            <div className="newPass">
                <label htmlFor="newPass">New Password: </label>
                <input id="newPass" type="password" name="pass" />
            </div>
            
            <div className="newPassRetype">
                <label htmlFor="newPass2">Retype: </label>
                <input id="newPass2" type="password" name="pass2" />
            </div>
            
            <input className="makeItemSubmit" type="submit" value="Submit" />
        </form>
    );
};

// Shows the username and plan, and lets the user switch plans or change their password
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
            if(result.error){
                return;
            }
            setAccount({...account, premium: result.premium});
            props.onPremiumChange();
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
            <h3 className="accUsername">Username: {account.username}</h3>
            <div className="accPlan">
                <h3>Plan: {planText}</h3>
                <button className="viewButton" onClick={handleToggle}>{buttonText}</button>
            </div>
            <div className="accPasword">
                <h3>Change Password:</h3>
                <button className="viewButton" onClick={() => setShowPassword(!showPassword)}>{passwordButtonText}</button>
                {showPassword && <ChangePassword />}
            </div>
        </div>
    );
}

// Main component. Holds the current view and the premium status.
const App = () => {
    const [reloadItems, setReloadItems] = useState(false);
    const [premium, setPremium] = useState(false);
    
    // Which page is showing: library, feed, or account
    const [view, setView] = useState('library');

    // Asks the server if the user has premium
    const loadPremium = async () => {
        try{
            const response = await fetch('/getAccount');
            const data = await response.json();
            setPremium(data.premium);
        }catch(err){
            console.log(err);
        }
    };

    useEffect(() => {
        loadPremium();
    }, []);

    // premium change title with a plus
    useEffect(() => {
        let title = 'Media Life';
        if(premium){
            title += ' +';
        }        
        
        document.getElementById('navTitle').textContent = title;
    }, [premium]);

    // hide error when changed view
    useEffect(() => {
        helper.hideError();
    }, [view]);

    return (
        <div>
            {createPortal(<NavBar setView={setView} />, document.getElementById('navButtons'))}
            {view === 'library' &&
                <div>
                    <div id="makeItem">
                        <ItemForm triggerReload={() => setReloadItems(!reloadItems)} />
                    </div>
                    <h1 className="pageTitle">My Library</h1>
                    <div id="items">
                        <ItemList 
                        items={[]} reloadItems={reloadItems} 
                        triggerReload={() => setReloadItems(!reloadItems)}/>
                    </div>
                </div>
            }
            {view === 'feed' &&
            <div>
                <h1 className="pageTitle">My Feed</h1>
                <div id="items">
                    <PublicFeed />
                </div>
            </div>
            }
            {view === 'account' &&
                <div>
                    <h1 className="pageTitle">Account Info</h1>
                    <Account onPremiumChange={loadPremium} />
                </div>
            }

        </div>
    );
};

const init = () => {
    const root = createRoot(document.getElementById('app'));
    root.render( <App /> );
};

window.onload = init;