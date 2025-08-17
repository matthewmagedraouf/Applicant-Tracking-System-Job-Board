'use client'

import React, { useMemo } from 'react'
import Select, { SingleValue, StylesConfig } from 'react-select'
import { City, Country } from 'country-state-city'

export interface CityOption {
  value: string
  label: string
  stateCode?: string
  countryCode: string
}

interface CitySelectProps {
  value?: string
  onChange: (city: string | null) => void
  countryName?: string | null
  placeholder?: string
  isDisabled?: boolean
  className?: string
  error?: boolean
}

export const CitySelect: React.FC<CitySelectProps> = ({
  value,
  onChange,
  countryName,
  placeholder = "Select a city...",
  isDisabled = false,
  className = "",
  error = false
}) => {
  // Find country code from country name
  const countryCode = useMemo(() => {
    if (!countryName) return null
    const country = Country.getAllCountries().find(
      c => c.name.toLowerCase() === countryName.toLowerCase()
    )
    return country?.isoCode || null
  }, [countryName])

  // Get cities for the selected country
  const cityOptions: CityOption[] = useMemo(() => {
    if (!countryCode) return []
    
    const cities = City.getCitiesOfCountry(countryCode)
    if (!cities) return []

    return cities.map(city => ({
      value: city.name,
      label: city.name,
      stateCode: city.stateCode,
      countryCode: city.countryCode
    })).sort((a, b) => a.label.localeCompare(b.label))
  }, [countryCode])

  const selectedOption = value ? cityOptions.find(option => option.value === value) : null

  const handleChange = (selectedOption: SingleValue<CityOption>) => {
    onChange(selectedOption ? selectedOption.value : null)
  }

  const customStyles: StylesConfig<CityOption> = {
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
    <Select<CityOption>
      value={selectedOption}
      onChange={handleChange}
      options={cityOptions}
      placeholder={countryName ? placeholder : "Please select a country first"}
      isDisabled={isDisabled || !countryName}
      isSearchable
      className={className}
      classNamePrefix="react-select"
      styles={customStyles}
      menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
      noOptionsMessage={({ inputValue }) => 
        !countryName 
          ? "Please select a country first"
          : inputValue 
            ? `No cities found matching "${inputValue}"`
            : "No cities available"
      }
      filterOption={(option, inputValue) =>
        option.label.toLowerCase().includes(inputValue.toLowerCase())
      }
    />
  )
}