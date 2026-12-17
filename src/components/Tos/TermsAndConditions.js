import React from 'react';
import { connect } from 'react-redux';
import { withTranslation} from "react-i18next";
import Grid from '@material-ui/core/Grid';
import Services from '../../api/api';
import OffileDb from '../../config/pouchDB';
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import { logError } from '../../helpers/auth';
class Tos extends React.Component {

  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      content: ''
    }
  }

  componentDidMount() {
    gaLogEvent("Terms and Conditions", '', '');
    gaLogScreen("TOS");
    OffileDb.setDatabase()
    if (navigator.onLine) {
      this.getdata();
    }else{
      this.loadOfflineData();
    }
  };

  getdata() {
    let that = this;
    var params = {
      "communityId": that.props.communityuid,
      "contentId": 74,
      "languageId": that.props.langId,
    }
    OffileDb.getData('tospage').then(function (result) {
      console.log("tospage result>>",result)
      if (!result.status && result.status != 404) {
        that.setState({
          content: result.data.contentList[0],
          isLoading: false
      });
      }else{
        Services.getStaticContent(params).then(res => {
          try{
            console.log('getStaticContent>>', res)
            that.setState({ content: res.data.data.contentList[0] })
            OffileDb.setData('tospage', res.data.data)
          }catch(err){
            console.log("err::", err)
            var errorObj = {
              component: 'TermsAndConditions',
              method: 'getdata',
              error: err
            }
            logError(errorObj);
          }
        })
      }
    });
  }

  loadOfflineData() {
    var that = this;
    OffileDb.getData('tospage').then(function (result) {
      console.log(result)
      if (result.status && result.status == 404) {
      } else {
        that.setState({
          content: result.data.contentList[0],
          isLoading: false
        });
      }
    });
  }

  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    let content = this.state.content;
    return (
      <div className="gk-page getknowledgeable_page">

        {
          templateID == 1 && (
            <div className="backgroundivholder">
              <div className="bgdiv1">
                <div className="welcometopcurve">
                  <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z" class="shape-fill"></path>
                  </svg>
                </div>
              </div>
              <div className="bgdiv2"></div>
            </div>
          )
        }

        <div className="term-condition-page">
          <div className="terms-condition-container">
            <Grid container spacing={3} className="gridcontainer">
              <Grid item xs={12}>
                <div className="terms-condition-content" dangerouslySetInnerHTML={{ __html: content.shortDesc }} />
              </Grid>
              {/* <Grid item xs={12} className="m-0 p-0">
                <p className="mb-0 m-0 p-0 text-center">
                  <img className="poweredbyimg m-0" src={imgUrl.poweredby} />
                </p>
              </Grid> */}

            </Grid>
          </div>
        </div>

      </div>
    );
  }
}

const mapStateToProps = state => {
  let { storeState } = state;
  console.log(state)
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
}

let newTos = withTranslation()(Tos);
export default connect(mapStateToProps, {})(newTos)