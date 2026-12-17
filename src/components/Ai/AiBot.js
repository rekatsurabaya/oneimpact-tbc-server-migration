import React, { Component } from "react";
import swal from "sweetalert";
import { withTranslation, Trans } from "react-i18next";
import { connect } from "react-redux";
import {
  withRouter
} from "react-router-dom";
import {
  withTheme
} from "@material-ui/core/styles";
import ApiServices from "../../api/api";
import { addResponseMessage, addUserMessage, Widget } from 'react-chat-widget';

import Services from "../../api/api";
import {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  setcomponentbgcolor,
  setNotiCounter
} from "../../redux/actions/appActions";
import CancelIcon from '@material-ui/icons/Cancel';
import moment from 'moment';
import * as _ from "lodash";
import { getLsData, removeLsData, setLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
import imgUrl from '../../assets/images/imageUrl.js';
import Fab from '@material-ui/core/Fab';

class AiBot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      anchorEl: null,
      micActive: false,
      showBot: true,
      QAphrases: [],
      botResponse: '',
      showBotText: false,
      AIchatbot: false,
      AIchatbotname: "",
      triggerFlag: false,
      menuList: [],
      phrases: [],
      triggerWords: [],
      emergencyContactsList: {},
      showBotText: false,
      botUrl: '',
      showBot: false,
      surveyLength: 0,
      messageType: '',
    };
    this.speakText = this.speakText.bind(this);
    this.speakTextRussian = this.speakTextRussian.bind(this);
    this.getEmergencyContacts = this.getEmergencyContacts.bind(this);

  }

  componentDidMount() {
    this.isVoiceBotEnabled();
  }

  getSurveyDetails() {
    var nonAISurvey = [];
    var param = {
      communityId: this.props.communityuid,
      languageId: parseInt(this.props.langId)
    };
    if(navigator.onLine){
      ApiServices.getSurveyByCommunityId(param).then((res) => {
        try{
          if (res && res.data && res.data.data && res.data.data.length > 0) {
            Object.entries(res.data.data).forEach(entry => {
              const [key, value] = entry;
              console.log(value)
              nonAISurvey = res.data.data.filter(s => s.isAIspecific != true)
              console.log("nonAISurvey", nonAISurvey)
              this.setState({ surveyList: nonAISurvey});
              ///OffileDb.setData('surveyList',nonAISurvey);

              // this.getSectionBySurveyId(nonAISurvey[0])
            })
            this.getSectionBySurveyId(nonAISurvey[0])
          }
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'AiBot',
            method: 'getSurveyDetails',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  getSectionBySurveyId(obj) {
    this.setState({ isSectionEnabled: obj.isSectionEnabled })
    if (navigator.onLine) {
      var param = {
        communityId: obj.communityId,
        languageId: this.props.langId,
        surveyId: obj.id,
      };

      ApiServices.getSectionBySurveyId(param).then((res) => {
        try {
          if (res && res.data && res.data.data && res.data.data.length > 0) {
            this.setState({
              sectionDetails: res.data.data[0],
              isLoading: false,
            });
            this.getQuestionsBySurveyId(res.data.data[0]);
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'AiBot',
            method: 'getSectionBySurveyId',
            error: err
          }
          logError(errorObj);
        }
      });
    } else {
      this.loadOfflineData(obj.id)
    }
  }

  getQuestionsBySurveyId(obj) {

    if (navigator.onLine) {
      var localid = "surveyDetails" + obj.surveyId
      var param = {
        communityId: obj.communityId,
        languageId: this.props.langId,
        sectionId: obj.id,
        surveyId: obj.surveyId
      };

      ApiServices.getSurveySectionQuestionsBySectionId(param).then((res) => {
        try {
          if (res && res.data && res.data.data && res.data.data.length > 0) {

            this.setState({
              serviceDetails: res.data.data,
              surveyLength: res.data.data.length,
              isLoading: false,
            });
            //OffileDb.setData(localid, res.data.data)
            //this.loadOfflineSurveyForm(obj)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'AiBot',
            method: 'getQuestionsBySurveyId',
            error: err
          }
          logError(errorObj);
        }
      });
    } else {
      this.loadOfflineData(obj.surveyId)
    }
  }

  askSurveyQuestion(i) {
    var that = this;
    var optionStr = "";
    var optionObj = {};
    optionObj = that.state.serviceDetails[i].questionnaire[0].optionMap;
    optionStr = Object.values(optionObj).join(", ");
    if (Object.values(optionObj) && Object.values(optionObj).length == 0) {
      that.speakText(that.state.serviceDetails[i].questionnaire[0].title);
    } else {
      that.speakText(that.state.serviceDetails[i].questionnaire[0].title + " " + "Your options are: " + optionStr);
    }
    console.log(that.state.serviceDetails[i].questionnaire[0].title + " " + "Your options are: " + optionStr);
    that.stopRecognition();
  }

  verifyUserResponse(i, str) {
    var that = this;
    str = str.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'’]/g, "");
    str = str.replace(/\s{2,}/g, " ");
    var res = false;
    var optionObj = {};
    var optionArr = [];
    var lowerCaseOptionArr = [];
    var counter = 0;
    optionObj = that.state.serviceDetails[i].questionnaire[0].optionMap;
    optionArr = Object.values(optionObj);
    for (var ele of optionArr) {
      var temp = ele.toLowerCase();
      temp = temp.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'’]/g, "");
      temp = temp.replace(/\s{2,}/g, " ");
      lowerCaseOptionArr[counter] = temp;
      counter++;
    }
    res = lowerCaseOptionArr.includes(str);
    console.log("Verify me::", str)
    console.log("Verify me::", lowerCaseOptionArr)
    console.log("Verify me::", res)
    if (lowerCaseOptionArr && lowerCaseOptionArr.length == 0) {
      return true;
    } else {
      return res;
    }
  }

  getOptionValue(i, str) {
    var that = this;
    str = str.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'’]/g, "");
    str = str.replace(/\s{2,}/g, " ");
    var res = false;
    var optionObj = {};
    var optionArr = [];
    var lowerCaseOptionArr = [];
    var counter = 0;
    optionObj = that.state.serviceDetails[i].questionnaire[0].optionMap;
    optionArr = Object.values(optionObj);
    for (var ele of optionArr) {
      var temp = ele.toLowerCase();
      temp = temp.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'’]/g, "");
      temp = temp.replace(/\s{2,}/g, " ");
      lowerCaseOptionArr[counter] = temp;
      counter++;
    }
    if (lowerCaseOptionArr && lowerCaseOptionArr.length == 0) {
      return str;
    } else {
      for (var i = 0; i < lowerCaseOptionArr.length; i++) {
        if (str == lowerCaseOptionArr[i]) {
          console.log("test", optionArr[i])
          return ("option_" + (i + 1));
        }
      }
    }
  }

  
  fakeStartRecognition() {
    if (window.cordova) {
      var STTSettings = {
        language:localStorage.getItem('i18nextLng')? localStorage.getItem('i18nextLng').split('_').join('-'):"",
        showPopup: false
      };
      var that = this;
      console.log("this.botInitialized", that.state.botInitialized);
      if (that.state.botInitialized == false) {
        console.log("that.state.botInitialized2", that.state.botInitialized);
        that.setState({
          botInitialized: true
        })

        window.plugins.speechRecognition.hasPermission(function (isGranted) {
          if (isGranted) { } else {
            window.plugins.speechRecognition.requestPermission(function () {


            }, function (err) {
              console.log(err);
            })
          }
        });
        window.plugins.speechRecognition.startListening(function (phrases) {


        }, function (err) {
          console.error(err);
        }, STTSettings);

      } else {

      }
    }
  }

  speakText(text) {
    var that = this;
    var speechRate = 1;
    if(window.cordova && window.cordova.platformId == 'ios'){
      speechRate = 1.5;
    }
    console.log("text", text);
    that.stopRecognition();
    // annyang.abort();
    // let self = this;

    if (window.cordova) {
      document.addEventListener('deviceready', function () {
        window.TTS.speak(
          {
            text: text,
            locale: getLsData('botlanguage')? getLsData('botlanguage').split('_').join('-'):"",
            // voiceType: 'Female',
            rate: speechRate,
            // cancel: false
          }, function () {
            console.log("text::", text);
            that.setState({ micActive: false });
            // annyang.abort();
          }, function (reason) {
            alert(reason);
          });
      })
      document.addEventListener("pause",
      function () {
        window.TTS.speak("");
      }, false);
    } else {
      // Jarvis.say(text, {
      //   onEnd() {
      //     // annyang.abort();
      //   }
      // });
    }
  }

  speakTextRussian(text) {
    console.log("text", text);
    // annyang.abort();
    // let self = this;
    if (window.cordova) {
      document.addEventListener('deviceready', function () {
        window.TTS.speak({ text: text, locale: 'ru-RU' }, function () {
          console.log("text::", text);
          // annyang.abort();
        }, function (reason) {
          alert(reason);
        });
      })
      document.addEventListener("pause",
      function () {
        window.TTS.speak("");
      }, false);
    } else {
      // Jarvis.say(text, {
      //   onEnd() {
      //     // annyang.abort();
      //   }
      // });
    }
    // this.toggleAnnyang();
  }

  isVoiceBotEnabled() {

    var param = {
      communityId: this.props.communityuid
    };
    var botlanguage = getLsData('botlanguage');
    console.log("isVoiceBotEnabled>>", param, JSON.stringify(param));
    var that = this;
    if(navigator.onLine){
      Services.getVoicBotStatus(param).then((data) => {

          if(data.data && data.data.data){
            data.data.data.voiceBotEnabledLanguages.map((item) => {
              if(item.isWhatsAppBotEnabled){
                setLsData('isWhatsAppBotEnabled', item.isWhatsAppBotEnabled);
              }
              if(item.whatsAppBotUrls){
                setLsData('whatsAppBotUrls', item.whatsAppBotUrls);
              }
            })
          }
        
        if (data.data && data.data.data && data.data.data.isVoiceBotEnabled) {
          console.log("isVoiceBotEnabled>>", data.data.data.isVoiceBotEnabled);
          setLsData('isVoiceBotEnabled', data.data.data.isVoiceBotEnabled);
          console.log("isVoiceBotEnabled>>", data.data.data);
          console.log("chatbotname::", data.data.data.botName)
          this.setState(
            {
              AIchatbot: data.data.data.isRasaBotEnabled,
              AIchatbotname: data.data.data.botName,
            }
          ); 
          data.data.data.voiceBotEnabledLanguages.map((item) => {
            console.log("item::", item);
            console.log("item.rasaBotLanguageUrls", item.rasaBotLanguageUrls);
            if(botlanguage && item.locale == botlanguage){
              that.setState({
                botUrl: item.rasaBotLanguageUrls
              })
            }else{
              if (item.locale == localStorage.getItem('i18nextLng')) {
                that.setState({
                  botUrl: item.rasaBotLanguageUrls
                })
              }
              getLsData('botlanguage', localStorage.getItem('i18nextLng'));
            }
          })
          // if(getLsData('CommunityId') == '3a3c69c8c7006b8c670e6fcd06df2d57'){
          //   that.setState({
          //     botUrl: 'https://76f6dca010e8.ngrok.io/webhooks/rest/webhook'
          //   })
          // }else{
          //   if(localStorage.getItem('i18nextLng') == 'hi_IN'){
          //     that.setState({
          //       botUrl: 'https://d56fad9b4087.ngrok.io/webhooks/rest/webhook'
          //     })
          //   }else{
          //     that.setState({
          //       botUrl: 'https://5bba9b674e5a.ngrok.io/webhooks/rest/webhook'
          //     })
          //   }
          // }


          that.setState({
            showBot: data.data.data.isVoiceBotEnabled
          })
          // that.fakeStartRecognition();
          if (getLsData('isGreeted') == "false") {
            // that.speakText("Hi! welcome")
            setLsData('isGreeted', "true");
          }
          if (/*annyang && */getLsData('BotInnit') == "false") {
            // annyang.setLanguage("en_US");
            // window.SpeechKITT.setStylesheet('../assets/css/flat.css');
            // window.SpeechKITT.setInstructionsText('Say hello!');
            // Render interface

            // window.SpeechKITT.setStartCommand(function () { that.startRecognition() });
            // window.SpeechKITT.setAbortCommand(function () { that.stopRecognition() });
            // window.SpeechKITT.vroom();

            that.getPhrases();
            that.getTriggerWords();
          }
          if (navigator.onLine) {
            this.getSurveyDetails();
          }
          this.getEmergencyContacts();
        } else {
          // window.SpeechKITT.hide();
        }
      })
    }
  }

  getPhrases() {
    // this.loadOfflineMeunLabel();
    // if (navigator.onLine) {
    var params = {
      communityId: this.props.communityuid,
      languageId: this.props.langId
    };
    if(navigator.onLine){
      Services.getPhrasesForVoiceBot(params).then((res) => {
        if (res.data.status == 200) {
          this.setState(
            {
              phrases: res.data.data,
            }
          );
    
          // OffileDb.setData("MenuLabel", res.data.data.label);
        }
      });
    }
    // }
  }
  getEmergencyContacts() {
    // this.loadOfflineMeunLabel();
    // if (navigator.onLine) {
    var params = {
      userId: getLsData("obj").userId
    };
    if(navigator.onLine){
      Services.getEmergencyContacts(params).then((res) => {
  
        if (res && res.data && res.data.data && res.data.status == 0) {
          this.setState(
            {
              emergencyContactsList: res.data.data.emergencyContacts[0],
            }
          );

          // OffileDb.setData("MenuLabel", res.data.data.label);
        }
      });
    }
    // }
  }
  getTriggerWords() {
    // this.loadOfflineMeunLabel();
    // if (navigator.onLine) {
    var params = {
      communityId: this.props.communityuid,
      languageId: this.props.langId
    };
    if(navigator.onLine){
      Services.getTriggerWordsForVoiceBot(params).then((res) => {
        if (res.data.status == 200) {
          this.setState(
            {
              triggerWords: res.data.data.triggerWords,
            }
          );
      
          // OffileDb.setData("MenuLabel", res.data.data.label);
        }
      });
    }
    // }
  }

  changeBotLanguage(locale) {
    var param = {
      communityId: this.props.communityuid
    };
    var that = this;
    if(navigator.onLine){
      Services.getVoicBotStatus(param).then((data) => {
        console.log("isVoiceBotEnabled>>", data.data.data.isVoiceBotEnabled);
        console.log("voiceBotEnabledLanguages>>", data.data.data.voiceBotEnabledLanguages);
        
        data.data.data.voiceBotEnabledLanguages.map((item) => {
          console.log("item, locale::", item, locale);
          if (item.locale == locale) {
            console.log("item.rasaBotLanguageUrls", item.rasaBotLanguageUrls);
            console.log("item.isWhatsAppBotEnabled", item.isWhatsAppBotEnabled);
            that.setState({
              botUrl: item.rasaBotLanguageUrls
            })
            setLsData('botlanguage', locale);
            that.speakText("Your language has been changed");

            if(item.isWhatsAppBotEnabled){
              setLsData('isWhatsAppBotEnabled', item.isWhatsAppBotEnabled);
            }

          }
        })
        that.stopRecognition();
        // if(getLsData('CommunityId') == '3a3c69c8c7006b8c670e6fcd06df2d57'){
        //   that.setState({
        //     botUrl: 'https://76f6dca010e8.ngrok.io/webhooks/rest/webhook'
        //   })
        // }else{
        //   if(localStorage.getItem('i18nextLng') == 'hi_IN'){
        //     that.setState({
        //       botUrl: 'https://d56fad9b4087.ngrok.io/webhooks/rest/webhook'
        //     })
        //   }else{
        //     that.setState({
        //       botUrl: 'https://5bba9b674e5a.ngrok.io/webhooks/rest/webhook'
        //     })
        //   }
        // }

        console.log("isWhatsAppBotEnabled>>", data.data.data.isWhatsAppBotEnabled);
        console.log("whatsAppBotUrls>>", data.data.data.whatsAppBotUrls);
        if(data.data && data.data.data && data.data.data.isWhatsAppBotEnabled && data.data.data.whatsAppBotUrls){
          setLsData('isWhatsAppBotEnabled', data.data.data.isWhatsAppBotEnabled);
          setLsData('whatsAppBotUrls', data.data.data.whatsAppBotUrls);
        }

        if (data.data && data.data.data && data.data.data.isVoiceBotEnabled) {
          if (getLsData('isGreeted') == "false") {
            // that.speakText("Hi! welcome")
            setLsData('isGreeted', "true");
          }
          if (/*annyang && */getLsData('BotInnit') == "false") {
            // annyang.setLanguage("en_US");
            // window.SpeechKITT.setStylesheet('../assets/css/flat.css');
            // window.SpeechKITT.setInstructionsText('Say hello!');
            // Render interface

            // window.SpeechKITT.setStartCommand(function () { that.startRecognition() });
            // window.SpeechKITT.setAbortCommand(function () { that.stopRecognition() });
            // window.SpeechKITT.vroom();

            that.getTriggerWords();
            that.getPhrases();

          }


        } else {
          that.stopRecognition();
        }
      })
    }
  }

  handleNewUserMessage = (newMessage) => {
    console.log("newMessage", newMessage);
    try {
      var that = this;

      if (that.state.messageType == 'voice') {
        addUserMessage(newMessage);
      }
  
      var messageObj = {};
      if (getLsData("obj").userId) {
        messageObj.sender = getLsData("obj").userId;  // To replace with unique user 
      } else {
        messageObj.sender = "152828";
      }
      messageObj.message = newMessage;
      var responseText = "";
      // window.axios(
      //   {
      //     method: 'post',
      //     // url: 'https://uat.care.preventtb.org/imonservice/api/imonitor/rasa/chatbot/mywebhook',  // FOR WEBSITE HOSTING USE THIS URL
      //     url: that.state.botUrl,  // FOR WEBSITE HOSTING USE THIS URL
      //     data: messageObj
      //   }).then(function (response) {

      //     var i;
      //     for (i = 0; i < response.data.length; i++) {
      //       responseText = responseText + response.data[i].text;
      //     }
      //     addResponseMessage(responseText);
      //     that.speakText(responseText);
      //   });
      var botParams = {
        url: that.state.botUrl,
        text: messageObj
      }

      that.setState({ micActive: false });
      if(navigator.onLine){
        Services.getRasaResponse(botParams).then((response) => {
        
          if (response.status && response.status == 200) {
            console.log(response);
            var i;
            for (i = 0; i < response.data.length; i++) {
              responseText = responseText + response.data[i].text;
            }
            addResponseMessage(responseText);
            if (that.state.messageType == 'voice') {
              this.setState({
                botResponse: responseText,
                showBotText: true,
                messageType: ''
              })
            }
            that.speakText(responseText);
          } else {
            console.log('err')
          }
        })
      }

    } catch (err) {
      console.log("error::", err);
      var errorObj = {
        component: 'AiBot',
        method: 'handleNewUserMessage',
        error: err
      }
      logError(errorObj);
    }

  }

  submitApiData(params) {
    const { t } = this.props;
    const { tablist } = this.props;
    var self = this;
    ApiServices.addCaseSetForSurveyUsingPOST(params).then((res) => {
      try {
        if (res.data.status == 200) {
          this.increaseSurveyCount();
          swal({
            text: t("Thank you for your response"),
            icon: "success",
            button: t("Ok"),
          }).then((val) => {
            // if (self.state.inlineForm) {
            //   if (tablist.length == 1) {
            self.props.history.push("/layout");
            //   } else {
            //     self.props.handleChangeIndex(1);
            //   }
            // } else {
            //   self.props.history.push("/layout/survey");
            // }

          });
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'AiBot',
          method: 'submitApiData',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  handleSubmit(obj) {
    const { t } = this.props;
    let { lat, lng } = this.state;
    let serviceDetails = _.cloneDeep(this.state.serviceDetails);
    let { communityuid, langId } = this.props;
    var formObj = obj;
    let questionnaireArr = [];
    var questionarr = [];

    serviceDetails.forEach(obj => {
      questionarr = [...questionarr, ...obj.questionnaire]
    })

    questionarr.forEach((qobj) => {
      var id = qobj.id
      var value = formObj[id] != undefined ? formObj[id] : '';
      qobj.response = {
        value: Array.isArray(value) ? value : [value]
      }
      qobj.responseExtension = {};
      // if (qobj.dependentQuestionsList.length > 0) {
      //   this.checkDependentResponsed(qobj, formObj)
      // }
      questionnaireArr.push(qobj);
    })

    var now = new Date();
    let params = {
      communityId: communityuid,
      languageId: langId,
      questionResponse: questionnaireArr,
      sectionId: serviceDetails[0].sectionId,
      surveyId: serviceDetails[0].surveyId,
      offlineDate: this.state.offlineDate != '' && this.state.offlineDate ? this.state.offlineDate : moment(now).format('YYYY-MM-DD HH:mm:ss'),
      userDetails: {
        location: {
          coordinates: [lat, lng],
        },
        serialNumber: getLsData("deviceuuid"),
      },
      userId: getLsData("obj").userId,
    };
    console.log(params);
    if (Object.keys(formObj) && Object.keys(formObj).length != 0) {
      this.submitApiData(params)
    }
  }

  closeBotText() {
    console.log("closeBotText");
    this.setState({
      showBotText: false
    });
  }

  toggleMicClass() {
    console.log("toggleMicClass")
    if (window.cordova) {
      const currentBotState = this.state.micActive;
      this.setState({ micActive: !currentBotState });
      console.log("this.state.micActive", this.state.micActive)
      if (this.state.micActive == false) {
        this.setState({ micActive: true });
        this.startRecognition();
      } else {
        this.setState({ micActive: false });
        this.stopRecognition();
      }
    }
  };

  startRecognition() {
    console.log("startRecognition");
    var botlanguage = getLsData('botlanguage');
    if(!botlanguage){
      setLsData('botlanguage', localStorage.getItem('i18nextLng'));
    }
    if (window.cordova && window.TTS && window.plugins.speechRecognition) {
      window.TTS.speak("");
      var STTSettings = {
        language:getLsData('botlanguage')? getLsData('botlanguage').split('_').join('-'):"",
        showPopup: false
      };
      var that = this;
      window.plugins.speechRecognition.hasPermission(function (isGranted) {
        if (isGranted) {
          window.plugins.speechRecognition.startListening(function (phrases) {
            that.setState({ micActive: true });
            console.log("startRecognition", that.state.micActive);
            if (phrases != null && phrases.length > 0) {
              var message = phrases[0].toLowerCase();
              phrases[0] = message;
              console.log('Speech recognized : ' + phrases[0]);
              var triggerQAFlag = false;
              var triggerWords = that.state.triggerWords;
              var surveyTriggerWords = ["survey"];

              for (var str of triggerWords) {
                if (phrases[0].includes(str)) {
                  that.setState({
                    triggerFlag: true
                  })
                }
              }
              for (var str of surveyTriggerWords) {
                if (phrases[0].includes(str)) {
                  if (!getLsData('botSQ')) {
                    setLsData('botSQ', 0);
                  } if (!getLsData('awaitAnswer')) {
                    setLsData('awaitAnswer', false);
                  } if (!getLsData('botSA')) {
                    setLsData('botSA', '{}');
                  }
                }
              }

              var QAphrases = [];
              var AllQAphrases = [];
              that.state.phrases.map((comp) => {
                QAphrases.push(comp.talkBackBasedOnQuestions)
              })


              console.log("QAphrases", QAphrases);
              for (var str of QAphrases) {
                AllQAphrases.push(str);
                console.log("PString", str)
                console.log("Object str", Object.keys(str))
                console.log("Phrases", phrases[0]);
              }
              var myAllQAphrases = Object.assign({}, ...AllQAphrases);
              for (var i in myAllQAphrases) {
                myAllQAphrases[i.toLowerCase()] = myAllQAphrases[i];
                delete myAllQAphrases[i];
              }
              console.log("myAllQAphrases", myAllQAphrases);
              if (Object.keys(myAllQAphrases).includes(phrases[0])) {
                triggerQAFlag = true;
              }
              console.log(QAphrases)
              console.log("triggerQAFlag", triggerQAFlag)
              console.log("AllQAphrases", AllQAphrases)

              that.setState({
                QAphrases: myAllQAphrases,
              });
              console.log("triggerFlag",that.state)
              if (that.state.triggerFlag == true) {
                let list = '';
                if(getLsData("menuList")){
                  list = getLsData("menuList");
                  // that.setState({
                  //   menuList: list
                  // })
                }
                console.log("menulist::", list)
                list.map((menu) => {
                  if (menu.visible) {
                    console.log("getPhrases::", that.state.phrases)
                    that.state.phrases.map((comp) => {
                      console.log("comp::", comp);
                      console.log("menu::", menu);
                      if (comp.componentId == menu.componentId) {
                        console.log("comp.componentId == menu.componentId::", comp.componentId == menu.componentId)
                        for (var str of comp.phrases) {
                          console.log("str", str);
                          str = str.toLowerCase();
                          console.log("str2", str);
                          console.log("phrases", phrases);
                          console.log("comp.phrases", comp.phrases);
                          console.log("str", str);
                          console.log("phrases[0]", phrases[0]);
                          console.log("phrases[0].includes(str)", phrases[0].includes(str));
                          if (phrases[0].includes(str)) {
                            console.log("menu.path", menu.path);
                            that.props.setSelectedComponentObject({ id: menu.componentId, name: menu.name });
                            that.props.setBottomNavComponentObject({ id: menu.componentId, name: menu.name });
                            // if (getLsData("templateID") == 2) {
                            //   that.props.history.push("/layout2/" + menu.path);
                            // } else {
                            //   console.log(menu)
                            //   if (menu.path == "information") {
                            //     console.log("inside information");
                            //     // that.props.setSelectedComponentObject({ name: "Get Information", id: 51 });
                            //     // that.props.setBottomNavComponentObject({ name: "Get Information", id: 51 });
                            //     // if (getLsData("templateID") == 2) {
                            //     //   that.props.history.push("/layout2/" + menu.path);
                            //     // } else {
                            //     // }
                            //     that.props.history.push("/layout/" + menu.path);
                            //   } else {
                            //     that.props.history.push("/layout/" + menu.path);
                            //   }
                            // }

                            console.log(menu)
                              if (menu.path == "information") {

                                console.log("inside information");
                                // that.props.setSelectedComponentObject({ name: "Get Information", id: 51 });
                                // that.props.setBottomNavComponentObject({ name: "Get Information", id: 51 });
                                // if (getLsData("templateID") == 2) {
                                //   that.props.history.push("/layout2/" + menu.path);
                                // } else {
                                // }
                                setLsData('componentbgcolor',menu.layout.componentbgcolor);
                                that.props.setSelectedComponentObject({name: menu.name, id: menu.componentId, componentbgcolor:menu.layout.componentbgcolor});
                                that.props.setBottomNavComponentObject({name: menu.name, id: menu.componentId, componentbgcolor:menu.layout.componentbgcolor});
                                that.props.setcomponentbgcolor(menu.layout.componentbgcolor);
                                that.props.history.push("/layout/" + menu.path);                             
                              } else {
                                setLsData('componentbgcolor',menu.layout.componentbgcolor);
                                that.props.setSelectedComponentObject({name: menu.name, id: menu.componentId, componentbgcolor:menu.layout.componentbgcolor});
                                that.props.setBottomNavComponentObject({name: menu.name, id: menu.componentId, componentbgcolor:menu.layout.componentbgcolor});
                                that.props.setcomponentbgcolor(menu.layout.componentbgcolor);
                                that.props.history.push("/layout/" + menu.path);

                              }


                            let pageInfo = "There you go!";
                            if (comp.freeText) {
                              pageInfo = comp.freeText;
                            }
                            that.speakText(pageInfo);
                            break;
                          }
                        }
                      }
                    })
                  } else {
                    menu.childs.map((submenu) => {
                      console.log("submenu", submenu);
                      if (submenu.visible) {
                        that.state.phrases.map((comp) => {
                          console.log("comp2::", comp);

                          // hard coded please remove later
                          // if(submenu.componentId == 51){
                          //   comp.componentId = 51
                          // }

                          if (comp.componentId == submenu.componentId) {

                            
                            for (var str of comp.phrases) {
                              str = str.toLowerCase();
                              if (phrases[0].includes(str)) {
                                console.log("submenu", submenu);
                                that.props.setSelectedComponentObject({ id: comp.componentId, name: comp.name });
                                that.props.setBottomNavComponentObject({ id: comp.componentId, name: comp.name });
                                // if (getLsData("templateID") == 2) {
                                //   that.props.history.push("/layout2/" + submenu.path);
                                // } else {
                                  
                                // }
                                console.log("submenu.path", submenu.path);
                                if (submenu.path == "getknowledgeable") {
                                  
                                  console.log("inside information");
                                  setLsData('componentbgcolor',submenu.layout.componentbgcolor);
                                  that.props.setSelectedComponentObject({name: "Information", id: 51, componentbgcolor: submenu.layout.componentbgcolor});
                                  that.props.setBottomNavComponentObject({name: "Information", id: 51, componentbgcolor: submenu.layout.componentbgcolor});
                                  that.props.setcomponentbgcolor(submenu.layout.componentbgcolor);
                                  that.props.history.push("/layout/getknowledgeable");
                                } else {
                                  console.log("inside know your rights");
                                  setLsData('componentbgcolor',submenu.layout.componentbgcolor);
                                  that.props.setSelectedComponentObject({name: "Get To Know Your Rights", id: 28, componentbgcolor: submenu.layout.componentbgcolor});
                                  that.props.setBottomNavComponentObject({name: "Get To Know Your Rights", id: 28, componentbgcolor: submenu.layout.componentbgcolor});
                                  that.props.setcomponentbgcolor(submenu.layout.componentbgcolor);                            
                                  that.props.history.push("/layout/knowyourrights");

                                }
                                let pageInfo = "There you go!";
                                if (comp.freeText) {
                                  pageInfo = comp.freeText;
                                }
                                that.speakText(pageInfo);
                                break;
                              }
                            }
                          }
                        })
                      }
                    });
                  }
                })

                if (phrases[0].includes("setting")) {
                  if (getLsData("templateID") == 2) {
                    that.props.history.push({ pathname: `/layout2/settings`, name: "Settings" });
                  } else {
                    that.props.history.push({ pathname: `/layout/settings`, name: "Settings" });
                  }
                  that.speakText("There you go!")
                } else if (phrases[0].includes("home")) {
                  // setLsData('BotInnit', "true");
                  if (getLsData("templateID") == 2) {
                    that.props.history.push("/layout2");
                  } else {
                    that.props.history.push("/layout");
                  }
                  that.speakText("You're back on the Homepage.")

                } else if (phrases[0].includes("back")) {
                  switch (that.props.history.location.pathname) {
                    case '/layout/knowyourrights':
                      if (getLsData("templateID") == 2) {
                        // setLsData('BotInnit', "true");
                        that.props.history.push("/layout2");
                      } else {
                        that.props.history.push("/layout");
                      }

                      break;
                    case '/layout/getknowledgeable':
                      console.log("getknowledgeable");
                      if (getLsData("templateID") == 2) {
                        // setLsData('BotInnit', "true");
                        that.props.history.push("/layout2");
                      } else {
                        that.props.history.push("/layout");
                      }

                      break;
                    case '/layout/information':
                      console.log("information")
                      if (getLsData("templateID") == 2) {
                        // setLsData('BotInnit', "true");
                        that.props.history.push("/layout2");
                      } else {
                        that.props.history.push("/layout");

                      }

                      break;
                    case '/layout/nearme':
                      if (getLsData("templateID") == 2) {
                        // setLsData('BotInnit', "true");
                        that.props.history.push("/layout2");
                      } else {
                        that.props.history.push("/layout");
                      }

                      break;
                    case '/layout/peerchat':
                      if (getLsData("templateID") == 2) {
                        // setLsData('BotInnit', "true");
                        that.props.history.push("/layout2");
                      } else {
                        that.props.history.push("/layout");
                      }

                      break;
                    case '/layout/services':
                      if (getLsData("templateID") == 2) {
                        // setLsData('BotInnit', "true");
                        that.props.history.push("/layout2");
                      } else {
                        that.props.history.push("/layout");
                      }

                      break;
                    case '/layout/survey':
                      if (getLsData("templateID") == 2) {
                        // setLsData('BotInnit', "true");
                        that.props.history.push("/layout2");
                      } else {
                        that.props.history.push("/layout");
                      }
  
                      break;
                    default:
                      that.props.history.goBack();
                      break;
                  }
                  that.speakText("Alright!");
                } else if (phrases[0].includes("basic")) {
                  that.props.setSelectedComponentObject({ name: "Get Information", id: 51 });
                  that.props.setBottomNavComponentObject({ name: "Get Information", id: 51 });
                  if (getLsData("templateID") == 2) {
                    that.props.history.push("/layout2/getknowledgeable");
                  } else {
                    that.props.history.push("/layout/getknowledgeable");
                  }
                  that.speakText("You are in TB Basics information page")
                } else if (phrases[0].includes("update") || phrases[0].includes("Update") || phrases[0].includes("news")) {

                  that.speakText("Here you can view latest news from Stop TB Partnership")
                } else if (phrases[0].includes("people affected by TB tab") || phrases[0].includes("second tab") || phrases[0].includes("tab 2") || phrases[0].includes("tap 2")) {
                  that.speakText("You're on people affected by TB tab")
                } else if (phrases[0].includes("medical expert") || phrases[0].includes("first tab") || phrases[0].includes("tab 1") || phrases[0].includes("tap 1")) {
                  that.speakText("You're on medical expert tab")
                } else if (phrases[0].includes("message") || phrases[0].includes("survivor") || phrases[0].includes("video")) {
                  that.speakText("Here you can view messages from TB survivors")
                }
              } else if (triggerQAFlag == true) {
                console.log("that.state.phrases", that.state.QAphrases);
                that.speakText(that.state.QAphrases[phrases[0]])
                // window.SpeechKITT.abortRecognition()
                that.state.QAphrases.map((comp) => {
                  //this.state.phrases[0].talkBackBasedOnQuestions["what is tb"]
                  for (let str of Object.keys(comp.talkBackBasedOnQuestions)) {
                    console.log("PString 2", str)
                    console.log("Comp 2::", comp)
                    console.log("phrases[0]::", phrases[0])
                    if (str.includes(phrases[0])) {
                      let text = comp.talkBackBasedOnQuestions[str];
                      console.log("speakText text", text);
                      that.speakText(text);
                      break;
                    }
                  }
                })
              } else if (phrases[0].includes("call") || phrases[0].includes(that.state.emergencyContactsList.relation)) {
                that.speakText("calling " + that.state.emergencyContactsList.relation);
                if(window.plugins.CallNumber){
                  window.plugins.CallNumber.callNumber((res) => { console.log("succes", res) }, (res) => { console.log("err", res) }, that.state.emergencyContactsList.contactNumber, true);
                }
              } else if (phrases[0].includes("call") || phrases[0].includes(that.state.emergencyContactsList.relation)) {
                that.speakText("calling " + that.state.emergencyContactsList.relation);
                if(window.plugins.CallNumber){
                  window.plugins.CallNumber.callNumber((res) => { console.log("succes", res) }, (res) => { console.log("err", res) }, that.state.emergencyContactsList.contactNumber, true);
                }
              } else if (getLsData('awaitAnswer') && phrases[0].includes("survey") && (phrases[0].includes("don't want") || phrases[0].includes("close") || phrases[0].includes("stop") || phrases[0].includes("terminate") || phrases[0].includes("end") || phrases[0].includes("exit") || phrases[0].includes("quit"))) {
                that.speakText("Your survey has been saved successfully. Is there anything else I can help you with?");
                removeLsData('awaitAnswer');
              } else if (getLsData('awaitAnswer') && getLsData('awaitAnswer') == 'false') {
                var temp = getLsData('botSQ');
                console.log("look here", that.state.serviceDetails[temp].questionnaire[0].title)
                that.askSurveyQuestion(temp);
                // setLsData('botSQ', temp++);
                setLsData('awaitAnswer', true);
              } else if (getLsData('awaitAnswer') && getLsData('awaitAnswer') == 'true') {
                var tempForm = getLsData('botSA')
                var temp = getLsData('botSQ');
                console.log("temp before::", temp)
                tempForm[that.state.serviceDetails[temp].questionnaire[0].id] = phrases[0];
                setLsData('botSA', tempForm);
                if (that.verifyUserResponse(temp, phrases[0])) {
                  tempForm[that.state.serviceDetails[temp].questionnaire[0].id] = that.getOptionValue(temp, phrases[0]);
                  setLsData('botSA', tempForm);
                  temp++;
                }
                console.log("temp after::", temp)
                setLsData('botSQ', temp);
                if (that.state && that.state.serviceDetails && (getLsData('botSQ') == that.state.serviceDetails.length)) {
                  that.speakText("Thank you for your responses");
                  console.log("Final Survey Res", getLsData('botSA'));
                  that.handleSubmit(getLsData('botSA'));
                  removeLsData("awaitAnswer")
                  removeLsData("botSA")
                  removeLsData("botSQ")
                } 
                else {
                  that.askSurveyQuestion(temp);
                }
              } else {
                if (phrases[0].includes("change language") || phrases[0].includes("चेंज लैंग्वेज") || phrases[0].includes("भाषा बदलो")) { //more trigger words should be added here for change language
                  if(getLsData('botlanguage') == 'en_US'){
                    that.changeBotLanguage('hi_IN');
                  }else{
                    that.changeBotLanguage('en_US');
                  }
                } else {
                  that.handleNewUserMessage(phrases[0]);
                  that.setState({
                    messageType: 'voice'
                  });
                }
              }
            }
          }, function (err) {
            console.error(err);
          }, STTSettings);
          if(window.cordova.platformId == 'ios'){
            setTimeout(function(){
              that.stopRecognition();
            },4000);
          }
        } else {
          window.plugins.speechRecognition.requestPermission(function () {


          }, function (err) {
            console.log(err);
          })
        }
      }, function (notGranted) {
        that.setState({ micActive: false });
        window.plugins.speechRecognition.requestPermission(
          function (y) { console.log('y', y) }, function (y) { console.log('N', y) })
      });
    }
  }

  stopRecognition() {
    var that = this;
    console.log("stopRecognition");
    if (window.cordova && window.plugins.speechRecognition) {
      window.plugins.speechRecognition.stopListening(function () {
        that.setState({ micActive: false });
        console.log("stopRecognition", that.state.micActive);

        // No more recognition
        // window.SpeechKITT.abortRecognition();
      }, function (err) {
        console.log(err);
      });
    }
  }


  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    const open = Boolean(this.state.anchorEl);
    const id = open ? 'simple-popover' : undefined;
    console.log("this.state.showBot", this.state.showBot)
    return (
      <>
        <div className={this.state.showBot ? 'shown' : 'hide'}>
          {this.state.AIchatbot ? (
          <Widget
            handleNewUserMessage={this.handleNewUserMessage}
            title = {this.state.AIchatbotname}
            subtitle="Chatbot"
            profileAvatar={imgUrl.boticon}
          />) : ("")
          }
          <div style={{ position: 'absolute', bottom: '130px', right: '28px' }}>
            <div className={this.state.micActive ? 'active speech-btn other-speech-btn AImic' : 'speech-btn other-speech-btn AImic'} onClick={() => this.toggleMicClass()}></div>
          </div>
        </div>
        <div className={this.state.showBotText ? 'bot-spiken-text shown' : 'hide'}>
            <span className="msg-del-btn" onClick={() => this.closeBotText()}>{<CancelIcon />}</span>
            <div className="bot-inner-text">{this.state.botResponse}</div>
        </div>
      </>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: storeState.componentObj,
  };
};

const TransAiBot = withTranslation()(AiBot);
const ThemeServiceForm = withTheme(TransAiBot);
const routeServiceForm = withRouter(ThemeServiceForm);
export default connect(mapStateToProps, {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  setcomponentbgcolor,
  setNotiCounter
})(routeServiceForm);
