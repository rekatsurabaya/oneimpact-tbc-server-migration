import React from 'react';
import { connect } from 'react-redux';
import { withTranslation } from "react-i18next";
import Services from "../../api/api";
import { createStore } from 'redux';
import reducer from '../../redux/reducers/appReducer';
import { getLsData, setLsData } from '../../service/lsencryption';
import { logError } from '../../helpers/auth';
const store = createStore(reducer);
class CollectUserCurrentAppVersion extends React.Component {

  constructor(props) {
    super(props);
    this.store = store.getState();
    this.appVersion = null;
    this.state = {
      isLoading: false,
      content: ''
    }
  }

  componentDidMount() {
    this.checkUserAppversion();
  }

  checkUserAppversion() {
    const { t } = this.props;
    try {
      if (window.cordova) {
        var param = {
          id: this.store.communityId
        };
        var setUserAppVersionparams = {
          communityId: this.store.communityId,
          currentAppVersion: getLsData('userCurrentAppVersion').toString(),
          userId: getLsData("obj").userId,
        };
        var getUserAppVersionparams = {
          communityId: this.store.communityId,
          userId: getLsData("obj").userId,
        };
        console.log("setUserAppVersionparams::",setUserAppVersionparams);
        console.log("getUserAppVersionparams::",getUserAppVersionparams);
        if (navigator.onLine) {
          window.cordova.getAppVersion.getVersionNumber().then(function (version) {
            var currentVersion = Number(version.replace(/\./g, ''));
            console.log('appv', currentVersion)
            setLsData('userCurrentAppVersion', currentVersion);
            store.dispatch({ type: 'SET_APP_VERSION', payload: version })
            Services.getAppVersion(param).then((res) => {
              if(res.status != 200 || res == "Error: Network Error"){
                this.setState({
                  isLoading:false
                })
              }
              var appMinVersion = Number(res.data.data.appVersion.replace(/\./g, ''));
              console.log('appMinVersion', appMinVersion)
              console.log("currentVersion,appMinVersion::", currentVersion, appMinVersion)
              //user currentappversion set
              Services.setUserAppVersion(setUserAppVersionparams).then((res) => {
                if(res.status != 200 || res == "Error: Network Error"){
                  this.setState({
                    isLoading:false
                  })
                }
              })
              //user currentappversion get
              Services.getUserAppVersion(getUserAppVersionparams,'slowinternet').then((res) => {
                if(res.status != 200 || res == "Error: Network Error"){
                  this.setState({
                    isLoading:false
                  })
                }
              })
            })
          });
        }else{
          this.setState({
            isLoading:false
          })
        }
      }
    } catch (err) {
      console.log(err);
      var errorObj = {
        component: 'CollectUserCurrentAppVersion',
        method: 'checkUserAppversion',
        error: err
      }
      logError(errorObj);
    }
  }

  render() {
    const { t } = this.props;
    let content = this.state.content;
    return ('');
  }
}

const mapStateToProps = state => {
  let { storeState } = state;
  console.log(state)
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
}

let UserVersion = withTranslation()(CollectUserCurrentAppVersion);
export default connect(mapStateToProps, {})(UserVersion)