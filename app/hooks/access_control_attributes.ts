// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useCallback, useEffect, useRef, useState} from 'react';

import {fetchChannelAccessControlAttributes} from '@actions/remote/channel_access_control_attributes';
import {useServerUrl} from '@context/server';

/**
 * A hook for fetching access control attributes for a channel.
 *
 * @param entityType - The type of entity (e.g., 'channel')
 * @param entityId - The ID of the entity
 * @param hasPolicyEnforced - Whether the entity has policy enforcement enabled
 * @returns An object containing the attribute tags, loading state, and fetch function
 */
export const useAccessControlAttributes = (
    entityType: 'channel',
    entityId: string | undefined,
    hasPolicyEnforced: boolean | undefined,
) => {
    const serverUrl = useServerUrl();
    const [attributeTags, setAttributeTags] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    // Use useRef to track if the component is mounted
    const isMounted = useRef(true);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            isMounted.current = false;
        };
    }, []);

    const fetchAttributes = useCallback(async () => {
        if (!entityId || !hasPolicyEnforced) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            if (entityType === 'channel') {
                const result = await fetchChannelAccessControlAttributes(serverUrl, entityId);

                if (isMounted.current) {
                    const tags: string[] = [];

                    // Process attributes into tags
                    if (result?.attributes && typeof result.attributes === 'object') {
                        // Extract values from attributes
                        const processValues = (values: any) => {
                            if (Array.isArray(values)) {
                                values.forEach((value) => {
                                    if (value !== undefined && value !== null) {
                                        tags.push(`${value}`);
                                    }
                                });
                            }
                        };

                        // Process each entry in the attributes object
                        Object.values(result.attributes).forEach(processValues);
                    }
                    setAttributeTags(tags);
                }
            }
        } catch (err) {
            if (isMounted.current) {
                setError(err as Error);
                setAttributeTags([]);
            }
        } finally {
            if (isMounted.current) {
                setLoading(false);
            }
        }
    }, [entityType, entityId, hasPolicyEnforced, serverUrl]);

    // Fetch attributes when the component mounts or when dependencies change
    useEffect(() => {
        fetchAttributes();
    }, [fetchAttributes]);

    return {
        attributeTags,
        loading,
        error,
        fetchAttributes,
    };
};
