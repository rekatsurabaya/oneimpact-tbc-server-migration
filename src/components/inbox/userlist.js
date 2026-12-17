import React, { Component} from 'react';
import { withTranslation, Trans } from "react-i18next";
import * as _ from "lodash";
import { connect } from "react-redux";
import { withRouter} from "react-router-dom";
import Grid from "@material-ui/core/Grid";
import Rating from '@material-ui/lab/Rating';
import Box from '@material-ui/core/Box';
import SearchBar from "material-ui-search-bar";
import { removeSpacetoLowerCase } from '../../api/helper';
import imgUrl from "../../assets/images/imageUrl";
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import DirectionsIcon from '@material-ui/icons/Directions';
import PhoneIcon from '@material-ui/icons/Phone';
import EmailIcon from '@material-ui/icons/Email';
import DescriptionIcon from '@material-ui/icons/Description';
import { logError } from '../../helpers/auth.js';
import service from '../../api/service';
import { getLsData, setLsData } from '../../service/lsencryption';
import api from '../../api/api';
import Questionnaire from '../Services/Questionnaire';
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import moment from 'moment';
import Loader from '../loaders/loader';

class UserList extends Component {

  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      allServiceList: [],
      finalServiceList: [],
      blueServicList: [],
      redServiceList: [],
      finalUserList: []
    }

  }
  componentDidMount() {
    gaLogEvent("Map marker", '', '');
    gaLogScreen("MapList");
    this.loadInbox();
  }

  loadInbox(){
    console.log("load inbox")
    var param = {
      communityId: this.props.communityuid,
      selectedLanguage: getLsData('langId'),
      communityService: false,
      loadAllData: false,
      caseStatus: 'open',
      limitDataFlag: true,
      limitFrom: 0,
      limitTo: 50,
      caseStatusList: [
        "Open",
        "Validated",
        "Declined",
        "Resolved",
        "Confirmed",
        "NotConfirmed",
        "Unable to resolve",
        "Deactivate",
      ]
    }
    api.getCaseListForService(param).then((res) => {
      if(res && res.data && res.data.data && res.data.data.caseList){
        console.log("getCaseListForInboxWithGlobalFilters res", res.data.data.caseList['Open']);
        
        let openServiceList = [];
        let resolvedServicelist = [];
        let combinedServiceList = [];
        let allServiceList = [];
        
        openServiceList = res.data.data.caseList['Open'];
        openServiceList = openServiceList.sort((b, a) => new moment(a.createdDate).unix() - new moment(b.createdDate).unix());
        openServiceList.forEach(function (element) {
          element.status = "open";
        });

        resolvedServicelist = res.data.data.caseList['Resolved'];
        resolvedServicelist = resolvedServicelist.sort((b, a) => new moment(a.createdDate).unix() - new moment(b.createdDate).unix());
        resolvedServicelist.forEach(function (element) {
          element.status = "resolved";
        });

        combinedServiceList.push(...openServiceList, ...resolvedServicelist);

        combinedServiceList.forEach(element => {
          if(element.serviceId == 474 || element.serviceId == 507 || element.serviceId == 494){
            console.log("element", element);
            allServiceList.push(element);
          }
        });
        const key = 'userId';

        const arrayUniqueByKey = [...new Map(allServiceList.map(item =>
          [item[key], item])).values()];

        console.log("combileRedServicesArray", allServiceList, arrayUniqueByKey)
       
        this.setState({
          isLoading: false,
          allServiceList: allServiceList,
          finalUserList: arrayUniqueByKey
        })
      }
    }).catch((err) => {
      console.log("err", err);
    });
  }

  allServics(element){
    console.log("allServics");
    this.setState({
      finalServiceList: this.state.allServiceList,
    })
  }

  goToInbox(element){
    console.log("goToInbox element", element)
    setLsData('lastUserId', element.userId);
    this.props.history.push({
      pathname: "/layout/inbox"
    });
  }

  renderItem(element){
    return (
      <>
        <Card className="inboxcard nobar">
          <CardContent className="pt-0px pb-0px" onClick={() => this.goToInbox(element)}>
            <Grid
              container
              spacing={3}
              className="gridcontainer"
            >
              <Grid item xs={12} className="text-left">
                <p>{element.userId}</p>
                {/* <p className="hospitalinfo">
                  {element.serviceName}<span className={element.status == 'open' ? 'open casetag' : 'resolved casetag'}>{element.status}</span>
                  {element.userId}
                </p> */}
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </>
    )
  }



  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    var list = [];

    return (
      <div className="inbox-page">
        <Loader isLoading={this.state.isLoading} />
        {
          templateID == 1 && (
            <div className="backgroundivholder">
              <div className="bgdiv1">
                <div class="welcometopcurve">
                  <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z" class="shape-fill"></path>
                  </svg>
                </div>
              </div>
              <div className="bgdiv2"></div>
            </div>
          )
        }
        <div className="gridcontainer">
        {
          this.state.finalUserList.map((Obj) => {
            return <>{this.renderItem(Obj)}</>;
          })
        }
        </div>
      </div>
    )
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
};

const transUserList = withTranslation()(UserList);
const routeUserList = withRouter(transUserList);
export default connect(mapStateToProps, {})(routeUserList);