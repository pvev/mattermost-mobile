// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {renderHook, act} from '@testing-library/react-hooks';

import * as ChannelAccessControlAttributesActions from '@actions/remote/channel_access_control_attributes';
import {useServerUrl} from '@context/server';

import {useAccessControlAttributes} from './access_control_attributes';

jest.mock('@context/server', () => ({
    useServerUrl: jest.fn(() => 'https://test-server.mattermost.com'),
}));

jest.mock('@actions/remote/channel_access_control_attributes', () => ({
    fetchChannelAccessControlAttributes: jest.fn(),
}));

describe('useAccessControlAttributes', () => {
    const mockServerUrl = 'https://test-server.mattermost.com';
    const mockEntityId = 'channel-id';
    const mockAttributes = {
        groups: ['group1', 'group2'],
        locations: ['location1'],
        departments: ['department1', 'department2', 'department3'],
    };

    beforeEach(() => {
        jest.clearAllMocks();
        (useServerUrl as jest.Mock).mockReturnValue(mockServerUrl);
    });

    it('should return empty tags when policy is not enforced', async () => {
        const {result} = renderHook(() => useAccessControlAttributes('channel', mockEntityId, false));

        expect(result.current.attributeTags).toEqual([]);
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe(null);
        expect(ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes).not.toHaveBeenCalled();
    });

    it('should return empty tags when entityId is undefined', async () => {
        const {result} = renderHook(() => useAccessControlAttributes('channel', undefined, true));

        expect(result.current.attributeTags).toEqual([]);
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe(null);
        expect(ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes).not.toHaveBeenCalled();
    });

    it('should fetch and process attributes when policy is enforced', async () => {
        (ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes as jest.Mock).mockResolvedValue({
            attributes: mockAttributes,
        });

        const {result, waitForNextUpdate} = renderHook(() => useAccessControlAttributes('channel', mockEntityId, true));

        // Initial state
        expect(result.current.loading).toBe(true);
        expect(result.current.attributeTags).toEqual([]);

        // Wait for the fetch to complete
        await waitForNextUpdate();

        // Check that the fetch was called with the correct parameters
        expect(ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes).toHaveBeenCalledWith(
            mockServerUrl,
            mockEntityId,
        );

        // Check that the attributes were processed correctly
        expect(result.current.attributeTags).toEqual(['group1', 'group2', 'location1', 'department1', 'department2', 'department3']);
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe(null);
    });

    it('should handle errors when fetching attributes', async () => {
        const mockError = new Error('Failed to fetch attributes');
        (ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes as jest.Mock).mockRejectedValue(mockError);

        const {result, waitForNextUpdate} = renderHook(() => useAccessControlAttributes('channel', mockEntityId, true));

        // Initial state
        expect(result.current.loading).toBe(true);
        expect(result.current.attributeTags).toEqual([]);

        // Wait for the fetch to complete
        await waitForNextUpdate();

        // Check that the error was handled correctly
        expect(result.current.attributeTags).toEqual([]);
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe(mockError);
    });

    it('should handle null or undefined values in attributes', async () => {
        (ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes as jest.Mock).mockResolvedValue({
            attributes: {
                groups: ['group1', null, undefined, 'group2'],
                locations: null,
                departments: undefined,
            },
        });

        const {result, waitForNextUpdate} = renderHook(() => useAccessControlAttributes('channel', mockEntityId, true));

        // Wait for the fetch to complete
        await waitForNextUpdate();

        // Check that null and undefined values were filtered out
        expect(result.current.attributeTags).toEqual(['group1', 'group2']);
    });

    it('should handle non-object attributes', async () => {
        (ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes as jest.Mock).mockResolvedValue({
            attributes: 'not an object',
        });

        const {result, waitForNextUpdate} = renderHook(() => useAccessControlAttributes('channel', mockEntityId, true));

        // Wait for the fetch to complete
        await waitForNextUpdate();

        // Check that non-object attributes result in empty tags
        expect(result.current.attributeTags).toEqual([]);
    });

    it('should handle non-array values in attributes', async () => {
        (ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes as jest.Mock).mockResolvedValue({
            attributes: {
                groups: 'not an array',
                locations: 123,
                departments: {key: 'value'},
            },
        });

        const {result, waitForNextUpdate} = renderHook(() => useAccessControlAttributes('channel', mockEntityId, true));

        // Wait for the fetch to complete
        await waitForNextUpdate();

        // Check that non-array values were handled correctly
        expect(result.current.attributeTags).toEqual([]);
    });

    it('should refetch when dependencies change', async () => {
        (ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes as jest.Mock).mockResolvedValue({
            attributes: mockAttributes,
        });

        const {waitForNextUpdate, rerender} = renderHook(
            (props) => useAccessControlAttributes('channel', props.entityId, props.hasPolicyEnforced),
            {
                initialProps: {
                    entityId: mockEntityId,
                    hasPolicyEnforced: true,
                },
            },
        );

        // Wait for the initial fetch to complete
        await waitForNextUpdate();
        expect(ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes).toHaveBeenCalledTimes(1);

        // Change the entityId
        rerender({
            entityId: 'new-channel-id',
            hasPolicyEnforced: true,
        });

        // Wait for the refetch to complete
        await waitForNextUpdate();
        expect(ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes).toHaveBeenCalledTimes(2);
        expect(ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes).toHaveBeenCalledWith(
            mockServerUrl,
            'new-channel-id',
        );

        // Change hasPolicyEnforced to false
        rerender({
            entityId: 'new-channel-id',
            hasPolicyEnforced: false,
        });

        // No refetch should happen
        expect(ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes).toHaveBeenCalledTimes(2);
    });

    it('should allow manual refetch with fetchAttributes', async () => {
        (ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes as jest.Mock).mockResolvedValue({
            attributes: mockAttributes,
        });

        const {result, waitForNextUpdate} = renderHook(() => useAccessControlAttributes('channel', mockEntityId, true));

        // Wait for the initial fetch to complete
        await waitForNextUpdate();
        expect(ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes).toHaveBeenCalledTimes(1);

        // Manually trigger a refetch
        act(async () => {
            await result.current.fetchAttributes();
        });

        // Wait for the refetch to complete
        await waitForNextUpdate();
        expect(ChannelAccessControlAttributesActions.fetchChannelAccessControlAttributes).toHaveBeenCalledTimes(2);
    });
});
