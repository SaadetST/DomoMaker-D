const helper = require('./helper.js');
const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');

const handleItem = (e, onItemAdded) => {
    e.preventDefault();
    helper.hideError();

    const name = e.target.querySelector('#itemName').value;
    const age = e.target.querySelector('#itemAge').value;
    const superpower = e.target.querySelector('#itemSuperpower').value;

    if(!name || !age || !superpower) {
        helper.handleError('All fields are required');
        return false;
    }

    helper.sendPost(e.target.action, {name, age, superpower}, onItemAdded);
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
            <label htmlFor="name">Name: </label>
            <input id="itemName" type="text" name="name" placeholder="Item Name" />
            
            <label htmlFor="age">Age: </label>
            <input id="itemAge" type="number" min="0" name="age" />
            
            <label htmlFor="superpower">Superpower: </label>
            <input id="itemSuperpower" type="text" name="superpower" placeholder="Item Super Power" />
            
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
        return (
            <div key={item.id} className="item">
                <img src="/assets/img/media.png" alt="item face" className="itemFace" />
                <h3 className="itemName">Name: {item.name}</h3>
                <h3 className="itemAge">Age: {item.age}</h3>
                <h3 className="itemSuperpower">Superpower: {item.superpower}</h3>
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

const App = () => {
    const [reloadItems, setReloadItems] = useState(false);

    return (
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
    );
};

const init = () => {
    const root = createRoot(document.getElementById('app'));
    root.render( <App /> );
};

window.onload = init;