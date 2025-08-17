'use client'

import React from 'react'
import Select, { SingleValue, StylesConfig } from 'react-select'
import countries from 'world-countries'

export interface NationalityOption {
  value: string
  label: string
  code: string
  flag: string
}

interface NationalitySelectProps {
  value?: string
  onChange: (nationality: string | null) => void
  placeholder?: string
  isDisabled?: boolean
  className?: string
  error?: boolean
}

// Transform countries data for nationality selection
const nationalityOptions: NationalityOption[] = countries.map((country) => {
  // Get demonym (nationality) from the country data
  const demonym = country.demonyms?.eng?.m || country.name.common
  
  return {
    value: demonym,
    label: demonym,
    code: country.cca2,
    flag: country.flag
  }
}).sort((a, b) => a.label.localeCompare(b.label))

// Remove duplicates (some countries might have same demonym)
const uniqueNationalityOptions = nationalityOptions.reduce((acc: NationalityOption[], current) => {
  const existing = acc.find(item => item.value === current.value)
  if (!existing) {
    acc.push(current)
  } else {
    // If we found a duplicate, prefer the one with more complete data
    if (!existing.code && current.code) {
      existing.code = current.code
    }
    if (!existing.flag && current.flag) {
      existing.flag = current.flag
    }
  }
  return acc
}, [])

// Custom Option component to show flag
const CustomOption = ({ data, ...props }: any) => (
  <div {...props.innerProps} className="flex items-center p-2 hover:bg-gray-100 cursor-pointer">
    <span className="mr-2 text-lg">{data.flag}</span>
    <span>{data.label}</span>
  </div>
)

// Custom SingleValue component to show flag in selected value
const CustomSingleValue = ({ data }: any) => (
  <div className="flex items-center">
    <span className="mr-2 text-sm">{data.flag}</span>
    <span>{data.label}</span>
  </div>
)

export const NationalitySelect: React.FC<NationalitySelectProps> = ({
  value,
  onChange,
  placeholder = "Select your nationality...",
  isDisabled = false,
  className = "",
  error = false
}) => {
  const selectedOption = value ? uniqueNationalityOptions.find(option => option.value === value) : null

  const handleChange = (selectedOption: SingleValue<NationalityOption>) => {
    onChange(selectedOption ? selectedOption.value : null)
  }

  const customStyles: StylesConfig<NationalityOption> = {
    control: (provided, state) => ({
      ...provided,
      borderColor: error ? '#ef4444' : state.isFocused ? '#3b82f6' : '#d1d5db',
      borderWidth: '1px',
      borderRadius: '0.375rem',
      paddingTop: '0.125rem',
      paddingBottom: '0.125rem',
      boxShadow: state.isFocused ? '0 0 0 2px rgba(59, 130, 246, 0.5)' : 'none',
      '&:hover': {
        borderColor: error ? '#ef4444' : '#9ca3af',
      },
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected 
        ? '#3b82f6' 
        : state.isFocused 
          ? '#f3f4f6' 
          : 'white',
      color: state.isSelected ? 'white' : '#374151',
      padding: '8px 12px',
    }),
    menu: (provided) => ({
      ...provided,
      zIndex: 50,
    }),
    menuPortal: (provided) => ({
      ...provided,
      zIndex: 50,
    }),
    placeholder: (provided) => ({
      ...provided,
      color: '#9ca3af',
    }),
  }

  return (
    <Select<NationalityOption>
      value={selectedOption}
      onChange={handleChange}
      options={uniqueNationalityOptions}
      placeholder={placeholder}
      isDisabled={isDisabled}
      isSearchable
      className={className}
      classNamePrefix="react-select"
      components={{
        Option: CustomOption,
        SingleValue: CustomSingleValue,
      }}
      styles={customStyles}
      menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
      filterOption={(option, inputValue) =>
        option.label.toLowerCase().includes(inputValue.toLowerCase()) ||
        (option.code && option.code.toLowerCase().includes(inputValue.toLowerCase()))
      }
    />
  )
}