import React from 'react';
import PopupInfoCard from './PopupInfoCard'
// import PopupTreeCard from './PopupTreeCard'
// import PopupTotemCard from './PopupTotemCard'
// import PopupViewpointCard from './PopupViewpointCard'
import PopupTreeCard from './PopupTreeCard';
const PopupHandler = ({type, info, closePopup}) => {

    return (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-75 flex justify-center items-center" onClick={closePopup}>
            {type === "InfoCard" ? (
                <PopupInfoCard info={info} />
            ) : type === "TreeCard" ? (
                <PopupTreeCard info={info} />
            // ) : type === "TotemCard" ? (
            //     <PopupTotemCard info={info} />
            // ) : type === "ViewpointCard" ? (
            //     <PopupViewpointCard info={info} />
            ) : (
                <div>ERROR en PopupHandler</div>
            )}
        </div>
    );
}

export default PopupHandler