import React, { useState } from 'react'
import { Edit2, Trash2, Sparkles, GripVertical } from 'lucide-react'
import type { Shortcut } from '../types/types'
import { extractHostname } from '../utils/helpers'

interface Props {
  shortcut: Shortcut
  onEdit: () => void
  onDelete: () => void
  isDragging?: boolean
}

export default function ShortcutCard({ 
  shortcut, 
  onEdit, 
  onDelete,
  isDragging = false
}: Props) {
  const [imageError, setImageError] = useState(false)
  const favicon = `https://www.google.com/s2/favicons?domain=${extractHostname(shortcut.url)}&sz=64`
  const gradientColor = shortcut.color || 'from-gray-500 to-gray-600'

  return (
    <div className="group relative">
      {/* Drag Handle - Shows on hover */}
      <div className="absolute -top-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 cursor-grab active:cursor-grabbing">
        <div className="bg-white/90 rounded-full p-1 shadow-lg">
          <GripVertical className="w-3 h-3 text-gray-700" />
        </div>
      </div>

      <a
        href={shortcut.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`block bg-gradient-to-br ${gradientColor} rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 ${
          isDragging ? 'cursor-grabbing' : 'cursor-pointer'
        }`}
        onDragStart={(e) => e.preventDefault()} // Prevent link drag, allow parent div drag
      >
        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-md">
            {!imageError ? (
              <img
                src={favicon}
                alt=""
                className="w-8 h-8"
                onError={() => setImageError(true)}
                draggable={false}
              />
            ) : (
              <div className="w-8 h-8 bg-gradient-to-br from-gray-200 to-gray-300 rounded-md flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-gray-500" />
              </div>
            )}
          </div>
          <div className="text-center">
            <h3 className="font-semibold text-white text-sm truncate max-w-full px-1">
              {shortcut.name}
            </h3>
          </div>
        </div>
      </a>
      
      {/* Action Buttons */}
      <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-1 z-10">
        <button
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onEdit()
          }}
          className="bg-white hover:bg-blue-50 text-blue-600 rounded-full p-1.5 shadow-lg transition-colors"
          title="Edit"
        >
          <Edit2 className="w-3 h-3" />
        </button>
        <button
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onDelete()
          }}
          className="bg-white hover:bg-red-50 text-red-600 rounded-full p-1.5 shadow-lg transition-colors"
          title="Delete"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  )
}