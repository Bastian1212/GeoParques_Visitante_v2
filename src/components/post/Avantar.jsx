import React from 'react'

const Avantar = ({name, picture}) => {
    return (
        <div className="flex items-center text-black">
          <img src={picture} className="w-12 h-12 rounded-full mr-4 " alt={name} />
          <div className="text-xl font-bold">{name}</div>
        </div>
      )
}

export default Avantar