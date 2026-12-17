export const getMasterLangugageList = 'community/getMasterLangugageList';
export const getCommunityList = 'community/getCommunityList';
export const getCommunityWiseLanguages = 'community/getCommunityWiseLanguages'
export const communitywiseLabels = 'community/getTranslationsByCommunityId';
export const setupDetails = 'community/setupDetails';
export const getServerConfigurationByCommunityId = 'community/getServerConfigurationByCommunityId';
export const getCommunityBrandingByCommunityId = 'community/getCommunityBrandingByCommunityId';
export const getTemplatesByCommunityId = 'community/getTemplatesByCommunityId';
export const contentListByCommunityId = 'cms/contentListByCommunityId';
export const getPatientByUserId='user/getPatientByUserId'
export const getUserListByHealthWorkerId = 'user/getUserListByHealthWorkerId'
export const getCommunitySectionLinking = 'community/getCommunitySectionLinking';
export const setUserAppVersion = 'user/setUserAppVersion';
export const getUserAppVersion = 'user/getUserAppVersion';
export const addUserForCommunity = 'user/addUserForCommunity';
export const getRegistrationQuestions = 'registration/getRegistrationQuestions';

export const getStaticContent = 'cms/getStaticContent';
export const getRoleWiseContent  = 'cms/getRoleWiseContent ';
export const likeContent  = 'cms/likeContent ';
export const unlikeContent  = 'cms/unlikeContent';
export const addCommentToContent  = 'cms/addCommentToContent';
export const getContentWiseComments  = 'cms/getContentWiseComments';
export const getContentHierearchy  = 'cms/getContentHierearchy';
export const contentSearch = 'cms/contentSearch'
export const getServiceByCommunityId = 'getInvolved/getServiceByCommunityId';
export const getQuestionsByServiceId = 'getInvolved/getQuestionsByServiceId';

export const addApplicant = 'user/addApplicant';
export const updateUserProfile = 'user/updateUserProfile';
export const updatefcmIdForUserUsingPOST = 'user/updatefcmIdForUser';
export const getUserProfile = 'user/getUserProfile';
// export const getApplicantByCommunityId = 'user/getApplicantByCommunityId';
export const getApplicantByCommunityId = 'user/getUsersByCommunityId';
export const getUserStatus = 'user/getUserStatus';
export const searchUserByName = 'user/searchUserByName';
export const addChatHistoryUsingUserId = 'user/addChatHistoryUsingUserId';
export const addChatHistoryOnGroupUsingUserId = 'user/addChatHistoryOnGroupUsingUserId';
export const updateChatHistoryOnGroupUsingUserId = 'user/updateChatHistoryOnGroupUsingUserId';
export const getForumGroupMsgCountForUserByCommunityId = 'user/getForumGroupMsgCountForUserByCommunityId';
export const checkIfForumchatIsApproved = 'user/checkIfForumchatIsApproved';
export const getListApplicantForChatApproval = 'user/getListApplicantForChatApproval';
export const approveApplicantForForumChat = 'user/approveApplicantForForumChat';
export const inactiveUser = 'user/inactiveUser';
export const checkIfApplicantExists = 'user/checkIfApplicantExists';
export const getCalenderRemaindersForUser = 'user/getCalenderRemaindersForUserApp';

export const getEmergencyContacts = 'user/getEmergencyContacts';
export const saveEmergencyContacts = 'user/saveEmergencyContacts';
export const IdentifyUserType = 'community/IdentifyUserType';
export const getVoicBotStatus = 'community/getCommunityChannelConfiguration'
export const getTriggerWordsForVoiceBot = 'voicebot/getTriggerWordsForVoiceBot';
export const getPhrasesForVoiceBot = 'voicebot/getPhrasesForVoiceBot';
export const forgotPassword='user/forgotPassword';
export const getContentLikeDataByUserId = 'cms/getContentLikeDataByUserId';
export const resetPassword='user/resetPassword';
export const getCommunityEvidenceCaptureFlags ='community/getCommunityEvidenceCaptureFlags';
export const getServiceEvidenceCaptureFlags = 'getInvolved/getServiceEvidenceCaptureFlags';
export const getSurveyEvidenceCaptureFlags = 'survey/getSurveyEvidenceCaptureFlags';
export const ResetPin = 'user/ResetPin';
export const getComponentList = 'roleAuth/getComponentList';
export const getRoleDetails = 'roleAuth/getRoleDetails';
export const getUserReportingThreshold = 'community/getUserReportingThreshold';
export const reportUserForCommunity = 'getConnected/reportUserForCommunity';
export const getallnearme = 'nearme/getallnearme';
export const searchnearme = 'nearme/searchNearmeByCommunityId';
export const getNearmeByName = 'nearme/getNearmeByName';
export const getRegionListForNearmeByCommunityId = 'nearme/getRegionListForNearmeByCommunityId';
export const getNearmeByCommunityId = 'nearme/getNearmeByCommunityId';
export const saveupdatenearmerating = 'nearme/addNearmeRating';
export const getNearMeTypes = 'nearme/getTypesByCommunityId';
export const getStateListForNearmeByCommunityId = 'nearme/getStateListForNearmeByCommunityId';

export const addCaseForService = 'caseSetForService/addCaseForService';
export const getCaseListForService = 'caseSetForService/getCaseListForService';
export const getCaseListForInboxWithGlobalFilters = 'caseSetForService/getCaseListForInboxWithGlobalFilters';
export const getCaseDetailsForService = 'caseSetForService/getCaseDetailsForService';

export const getCommunitywiseRoleList = 'roleAuth/getCommunitywiseRoleList';
export const getComponentWiseRoleDetails = 'roleAuth/getComponentWiseRoleDetails';

export const getSectionBySurveyId = 'survey/getSectionBySurveyId';
export const getSurveySectionQuestionsBySectionId = 'survey/getSurveySectionQuestionsBySectionId';
export const getSurveyByCommunityId = 'survey/getSurveyByCommunityId';
export const getQuestionsBySurveyId = 'survey/getQuestionsBySurveyId';
export const getMultipleSectionsWithQueResponseBySurveyId = 'survey/getMultipleSectionsWithQueResponseBySurveyId';
export const addCaseSetForSurveyUsingPOST = 'caseSetSurvey/addCaseSetForSurvey';
export const addCaseSetForSurveyMUltipleSections = 'caseSetSurvey/addCaseSetForSurveyMUltipleSections';
export const getCaseSetForSurveyByUserId = 'caseSetSurvey/getCaseSetForSurveyByUserId';
export const addCaseSetForSurveyWithMultipleSections = 'caseSetSurvey/addCaseSetForSurveyWithMultipleSections';
export const getCaseSetSurveyDetails = 'caseSetSurvey/getCaseSetSurveyDetails';
export const ChangeCaseStatusForService = 'caseSetForService/ChangeCaseStatusForService';
export const dashboardLogin = 'community/dashboardLogin';
export const getAppVersion = 'community/getAppVersion';
export const getAssistedModelFlag = 'community/getAssistedModelFlag'
export const getDashboardConfigurationByCommunityId = 'community/getDashboardConfigurationByCommunityId'
export const raiseJiraIssueForCommunity = 'community/raiseJiraIssueForCommunity'
export const setJiraFeeedbackAttachmnetForCommunity = 'community/setJiraFeeedbackAttachmnetForCommunity'
export const getHybridLocationComponent = 'community/getHybridLocationComponent'
export const getPinnedCmsDatabylimit = 'cms/getPinnedCmsDatabylimit'
export const getForumChatGroupUsersByForumChatId ="getConnected/getForumChatGroupUsersByForumChatId";
export const getUsersForForumGroupByCommunityId ="getConnected/getUsersForForumGroupByCommunityId";
export const getAvatarByCommunityId = 'getConnected/getAvatarByCommunityId';
export const getForumChatGroupByCommunityId = 'getConnected/getForumChatGroupByCommunityId';

export const remainderNotificationUsingWhatsapp = 'whatsapp/remainderNotificationUsingWhatsapp';

export const sendPushNotification = 'https://fcm.googleapis.com/fcm/send';

export const getMasterCaseStatusList = 'master/getMasterCaseStatusList';

export const sendFeedback = 'https://debug.duretechnologies.com/openIssue_nextGen.php';





