import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [themeColor, setThemeColor] = useState(null);

    const applyTheme = (color) => {
        if (!color) {
            // Reset to defaults
            document.documentElement.style.removeProperty('--primary-500');
            document.documentElement.style.removeProperty('--primary-600');
            return;
        }

        document.documentElement.style.setProperty('--primary-500', color);
        // Generative lighter/darker shades could be added here
        document.documentElement.style.setProperty('--primary-600', color);
    };

    // This can be called by pages that know the tenant context
    const setTenantTheme = async (tenantIdOrSlug) => {
        try {
            const response = await api.get(`/public/tenants/${tenantIdOrSlug}`);
            if (response.data.theme_color) {
                applyTheme(response.data.theme_color);
                setThemeColor(response.data.theme_color);
            } else {
                applyTheme(null);
            }
        } catch (err) {
            console.error("Failed to apply tenant theme", err);
            applyTheme(null);
        }
    };

    return (
        <ThemeContext.Provider value={{ themeColor, setTenantTheme, applyTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
