'use client'

import React from 'react'
import Select, { SingleValue, StylesConfig } from 'react-select'
import { Country } from 'world-countries'
import countries from 'world-countries'

export interface CountryOption {
  value: string
  label: string
  code: string
  flag: string
}

interface CountrySelectProps {
  value?: string
  onChange: (country: string | null) => void
  placeholder?: string
  isDisabled?: boolean
  className?: string
  error?: boolean
}

// Transform countries data for react-select
const countryOptions: CountryOption[] = countries.map((country: Country) => ({
  value: country.name.common,
  label: country.name.common,
  code: country.cca2,
  flag: country.flag
})).sort((a, b) => a.label.localeCompare(b.label))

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

export const CountrySelect: React.FC<CountrySelectProps> = ({
  value,
  onChange,
  placeholder = "Select a country...",
  isDisabled = false,
  className = "",
  error = false
}) => {
  const selectedOption = value ? countryOptions.find(option => option.value === value) : null

  const handleChange = (selectedOption: SingleValue<CountryOption>) => {
    onChange(selectedOption ? selectedOption.value : null)
  }

  const customStyles: StylesConfig<CountryOption> = {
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
    <Select<CountryOption>
      value={selectedOption}
      onChange={handleChange}
      options={countryOptions}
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