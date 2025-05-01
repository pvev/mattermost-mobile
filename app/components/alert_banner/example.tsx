// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useState} from 'react';
import {View, Button} from 'react-native';

import AlertBanner from './alert_banner';

const AlertBannerExample = () => {
    const [showInfoBanner, setShowInfoBanner] = useState(true);
    const [showWarningBanner, setShowWarningBanner] = useState(true);
    const [showErrorBanner, setShowErrorBanner] = useState(true);

    return (
        <View style={{flex: 1, padding: 16}}>
            {showInfoBanner && (
                <AlertBanner
                    type='info'
                    message='Channel access is restricted by user attributes'
                    description='Only people who match the specified access rules can be selected and added to this channel.'
                    tags={['Confidential', 'Dragon Spacecraft', 'Black Phoenix']}
                    isDismissable={true}
                    onDismiss={() => setShowInfoBanner(false)}
                    testID='info-banner'
                />
            )}

            {showWarningBanner && (
                <AlertBanner
                    type='warning'
                    message='This channel has been archived and is now read-only'
                    description='You can view the content but cannot post new messages or reactions.'
                    tags={['Archived']}
                    isDismissable={true}
                    onDismiss={() => setShowWarningBanner(false)}
                    testID='warning-banner'
                />
            )}

            {showErrorBanner && (
                <AlertBanner
                    type='error'
                    message='You do not have permission to post in this channel'
                    description='Contact your administrator if you believe this is a mistake.'
                    tags={['Restricted']}
                    isDismissable={true}
                    onDismiss={() => setShowErrorBanner(false)}
                    testID='error-banner'
                />
            )}

            <View style={{marginTop: 20}}>
                <Button
                    title='Reset Banners'
                    onPress={() => {
                        setShowInfoBanner(true);
                        setShowWarningBanner(true);
                        setShowErrorBanner(true);
                    }}
                />
            </View>
        </View>
    );
};

export default AlertBannerExample;
