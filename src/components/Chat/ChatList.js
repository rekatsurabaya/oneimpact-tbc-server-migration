import React, { Component } from "react";
import { connect } from "react-redux";
import * as _ from "lodash";
import OffileDb from "../../config/pouchDB";
import { withTranslation } from "react-i18next";
import { removeSpacetoLowerCase } from "../../api/helper";
import MicIcon from '@material-ui/icons/Mic';
import SearchIcon from '@material-ui/icons/Search';
import SearchBar from "material-ui-search-bar";
import { withRouter } from "react-router-dom";
import { auth } from "../../service/firebase";
import Button from "@material-ui/core/Button";
import Services from "../../api/api";
import ChatMenuList from "./ChatMenuList";
import { signup, signin, signInAnonymously, logError } from "../../helpers/auth";
import {
  withStyles,
  makeStyles,
  withTheme,
} from "@material-ui/core/styles";
import Grid from "@material-ui/core/Grid";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import DialogBox from "../DialogBox/DialogBox";
import DialogBoxUseAuth from "../DialogBox/DialogBoxUseAuth";
import { setFirebaseUserDetail } from "../../redux/actions/appActions";
import { gaLogEvent } from "../../helpers/analytics";
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";

//import "../../assets/css/customstyles.css";

const useStyles = makeStyles((theme) => ({
  root: {
    width: "100%",
    maxWidth: "36ch",
    backgroundColor: theme.palette.background.paper,
  },
  inline: {
    display: "inline",
  },
}));

class ChatList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      list: [],
      orignalList: [],
      orignalgroupList: [],
      applicantObj: {},
      limitfrom: 1,
      limitto: 50,
      showloadmore: true,
      isLoading: true,
      open: false,
      applicantLimit: 50,
      applicantid: 0,
      applicantusername: '',
      filterList: [],
      searchlist: [],
    };
    this.openChat = this.openChat.bind(this);
    this.handleOnSearch = this.handleOnSearch.bind(this);
    this.handlenewsearch = this.handlenewsearch.bind(this);
    this.handleGroupOnSearch = this.handleGroupOnSearch.bind(this);
    this.cancelSearch = this.cancelSearch.bind(this);
    this.cancelGroupSearch = this.cancelGroupSearch.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
    // this.handleClick =  this.handleClick.bind(this)
    // this.redirectToRoom = this.redirectToRoom.bind(this)
  }

  componentDidMount() {
    let that = this;
    try {
      gaLogEvent("chat " + that.props.compChatType, '', '');
    } catch (err) {
      var errorObj = {
        component: 'ChatList',
        method: 'galogEvent-chat',
        error: err
      }
      logError(errorObj);
      console.log("err::", err);
    }
    that.setState({ isLoading: true });
    console.log(that.props, that.state)
    if (that.props && that.props.compChatType == "peer") {
      if (!navigator.onLine) {
        that.setState({
          // list: that.props.chatConfig.chatGroup,
          isLoading: false,
        });
      }
      let userId = getLsData("obj").userId;
      let params = {
        communityId: that.props.communityuid,
        userId: userId,
        roleType: [
          "GuestUser",
          "Applicant"
        ],
        limitFrom: 0,
        limitTo: that.state.applicantLimit,
      };
      that.getApplicantList(params)
      that.getFirebaseUserList();
    } else if (that.props && that.props.compChatType == "admin") {
      let params = {
        communityId: that.props.communityuid,
        roleType: ["SuperAdmin"],
        limitFrom: 0,
        limitTo: 1
      };

      // that.getApplicantList(params)
      if (navigator.onLine) {
        const { t } = that.props;
        console.log("getApplicantList params::", params);
        var userid = getLsData("obj").userId;
        OffileDb.getData("adminlist").then(function (result) {
          console.log("adminlist result>>", result)
          if (!result.status && result.status != 404) {
            that.setState({
              list: result.data,
              orignalList: result.data,
              isLoading: false
            });
          } else {
            Services.getApplicantList(params).then((res) => {
              console.log("res::", res.data.status)
              if (res == "Request failed with status code 404") {
                that.setState({
                  showloadmore: false
                });
                // swal({
                //   text: t("No more users found"),
                //   icon: "warning",
                //   button: t("Ok"),
                // }).then((val) => {
                //   swal.close();
                // });
              }
              try {
                if (res.data.status == 200) {
                  res.data.data.map((applicant) => {
                    if (applicant.isactive && applicant.id != userid) {
                      that.state.filterList.push(applicant);
                    }
                  });
                  that.setState({
                    list: that.state.filterList,
                    orignalList: that.state.filterList,
                    isLoading: false,
                  });
                  OffileDb.setData("adminlist", that.state.filterList)
                  console.log("orignalList::", that.state.orignalList)
                  console.log("orignalListlength", that.state.orignalList?.length)
                  console.log("state::", that.state)
                }
              } catch (err) {
                console.log("Error::", err);
                var errorObj = {
                  component: 'ChatList',
                  method: 'componentDidMount',
                  error: err
                }
                logError(errorObj);
              }
            });
          }
        });
      } else {
        that.loadOfflineAdminlist();
      }
      that.getFirebaseUserList();
    } else {
      if (!navigator.onLine) {
        that.setState({
          // list: that.props.chatConfig.chatGroup,
          isLoading: false,
        });
      }
      that.getChatForumList();
    }
  }

  loadOfflineAdminlist() {
    var that = this;
    OffileDb.getData("adminlist").then(function (result) {
      console.log("adminlist result>>", result)
      if (!result.status && result.status != 404) {
        that.setState({
          list: result.data,
          orignalList: result.data,
          isLoading: false
        });
      }
    });
  }

  getApplicantList(params) {
    if (navigator.onLine) {
      const { t } = this.props;
      console.log("getApplicantList params::", params);
      var userid = getLsData("obj").userId;
      Services.getApplicantList(params, 'slowinternet').then((res) => {
        console.log("res::", res.data.status)
        if (res == "Request failed with status code 404") {
          this.setState({
            showloadmore: false
          });
          // swal({
          //   text: t("No more users found"),
          //   icon: "warning",
          //   button: t("Ok"),
          // }).then((val) => {
          //   swal.close();
          // });
        }
        try {
          if (res.data.status == 200) {
            this.setState({
              limitfrom: this.state.limitfrom + this.state.applicantLimit,
              limitto: this.state.limitto + this.state.applicantLimit
            });
            res.data.data.map((applicant) => {
              if (applicant.isactive && applicant.id != userid) {
                this.state.filterList.push(applicant);
              }
            });
            this.setState({
              list: this.state.filterList,
              orignalList: this.state.filterList,
              isLoading: false,
            });
            console.log("orignalList::", this.state.orignalList)
            console.log("orignalListlength", this.state.orignalList?.length)
            console.log("state::", this.state)
          }
        } catch (err) {
          console.log("Error::", err);
          var errorObj = {
            component: 'ChatList',
            method: 'getApplicantList',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  loadMore() {
    try {
      if (navigator.onLine) {

        let params = {
          communityId: this.props.communityuid,
          userId: getLsData("obj").userId,
          roleType: [
            "GuestUser",
            "Applicant"
          ],
          limitFrom: this.state.limitfrom,
          limitTo: this.state.limitto,
        };
        this.getApplicantList(params);
      }
    } catch (err) {
      console.log(err);
      var errorObj = {
        component: 'ChatList',
        method: 'loadMore',
        error: err
      }
      logError(errorObj);
    }
  }

  syncOnlineData() {
    this.componentDidMount();
  }

  getChatForumList() {
    let that = this;
    if (navigator.onLine) {
      let params = {
        communityId: that.props.communityuid,
        isactive: true,
      };
      console.log(params)
      OffileDb.getData("ForumChatGroupByCommunityId").then(function (result) {
        console.log("ForumChatGroupByCommunityId result>>", result)
        if (!result.status && result.status != 404) {
          that.setState({
            list: result.data,
            orignalgroupList: result.data
          });
        } else {
          Services.getForumChatGroupByCommunityId(params, 'slowinternet').then((res) => {
            try {
              console.log(res)
              if (res && res.data.status == 200) {
                let tempList = res.data.data.map(ele => {
                  return { ...ele, title: ele.groupName }
                })
                that.setState({
                  list: tempList,
                  orignalgroupList: tempList
                });
                OffileDb.setData("ForumChatGroupByCommunityId", tempList)
              }
              // that.getChatForumListMsgCount();
            } catch (err) {
              console.log("err::", err)
              var errorObj = {
                component: 'ChatList',
                method: 'getChatForumList',
                error: err
              }
              logError(errorObj);
            }
          }).catch((err) => {
            that.setState({
              list: [],
              isLoading: false,
            });
          });;
        }
      });
    } else {
      that.loadOfflineForumChatGroupByCommunityId();
    }
  }

  loadOfflineForumChatGroupByCommunityId() {
    var that = this;
    OffileDb.getData("ForumChatGroupByCommunityId").then(function (result) {
      console.log("ForumChatGroupByCommunityId result>>", result)
      if (!result.status && result.status != 404) {
        that.setState({
          list: result.data,
        });
      }
    });
  }


  getChatForumListMsgCount() {
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        userId: getLsData("obj").userId,
      };
      console.log("getChatForumListMsgCount", params)

      Services.getForumGroupMsgCountForUserByCommunityId(params).then((res) => {
        try {
          console.log("message count", res.data.data);
          console.log("this.state.list", this.state.list);
          var myTempList = this.state.list;
          for (var i = 0; i < myTempList.length; i++) {
            console.log("ele::", myTempList[i]);
            for (var j = 0; j < res.data.data?.length; j++) {
              console.log("myele", j);
              if (myTempList[i].id == res.data.data[j].groupId) {
                myTempList[i].countOfMsgs = res.data.data[j].countOfMsgs;
              }
            }
          }
          console.log("object3", myTempList)
          this.setState({
            list: myTempList,
            orignalList: myTempList,
            isLoading: false
          });
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'ChatList',
            method: 'getChatForumListMsgCount',
            error: err
          }
          logError(errorObj);
        }
      }).catch((err) => {
        this.setState({
          list: [],
          isLoading: false,
        });
      });;
    }
  }

  gotoChat(user) {
    ///layout/peerchat/chatwindow
    console.log("gotoChat>>", user, this.state.applicantObj);
    if (user != null) {
      this.props.history.push({
        pathname: "/layout/chatwindow",
        state: {
          applicant: this.state.applicantObj,
          userObj: user,
          chatType: this.props.compChatType,
        },
      });
    } else {
      this.signInAnonymously()
    }
  }

  getFirebaseUserList() {
  }

  buttonClick() {
    this.props.changeTab();
  }

  closeDialog() {
    this.setState({ open: false });
  }

  closeDialogAuth() {
    this.setState({ openAuth: false });
  }

  openChat(applicantObj) {
    try {
      console.log("openchat::", applicantObj);
      var usertabflag = false;
      var menuList = getLsData("menuList");
      var tab = menuList.filter(obj => obj.path == 'peerchat');
      if (tab && tab.length > 0) {
        var usretab = tab[0].childs.filter(obj => obj.isactive && obj.visible && obj.path == "user");
        if (usretab && usretab.length > 0) {
          usertabflag = true;
        }
      }
      this.setState({ applicantObj, }, () => {
        if (auth().currentUser == null && usertabflag) {
          this.setState({ open: true });
        } else {
          if (this.props && this.props.compChatType != "peer" && this.props.compChatType != "admin") {
            if (applicantObj.isModeratorRequired) {
              this.checkIfForumchatIsApproved(applicantObj)
            } else {
              this.setState({ isLoading: true });
              this.gotoChat(auth().currentUser);
            }

          } else {
            this.setState({ isLoading: true });
            this.gotoChat(auth().currentUser);
          }
        }
      }
      );
    } catch (err) {
      console.log(err)
      var errorObj = {
        component: 'ChatList',
        method: 'openChat',
        error: err
      }
      logError(errorObj);
    }
  }

  checkIfForumchatIsApproved(applicantObj) {
    let params = {
      communityId: this.props.communityuid,
      userId: getLsData("obj").userId,
      forumId: applicantObj.id,
      forumLabel: applicantObj.label
    };
    Services.checkIfForumchatIsApproved(params).then((res) => {
      try {
        let forumChatApproval = res.data.data.forumChatApproval;
        if (forumChatApproval == true) {
          this.setState({ isLoading: true });
          this.gotoChat(auth().currentUser);
        } else {
          this.setState({ openAuth: true });
        }
      } catch (err) {
        console.log("Error::", err);
        var errorObj = {
          component: 'ChatList',
          method: 'checkIfForumchatIsApproved',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  async createUser(email, password = "123456") {
    try {
      await signup(email, password).then((res) => {

        this.signinWithEmail(email, password);
      });
    } catch (error) {
      if (error.code == "auth/email-already-in-use") {
        this.signinWithEmail(email, password);
      } else {
        var errorObj = {
          component: 'ChatList',
          method: 'createUser-FB',
          error: error
        }
        logError(errorObj);
      }
    }
  }

  async signInAnonymously() {
    try {
      await signInAnonymously()
        .then((res) => {
          auth().onAuthStateChanged((user) => {

            if (user) {
              this.gotoChat(user);
            } else {
              console.log("error>>", user);
            }
          });
        })
        .catch();
    } catch (error) {
      this.setState({ error: error.message });
      var errorObj = {
        component: 'ChatList',
        method: 'signInAnonymously',
        error: error
      }
      logError(errorObj);
    }
  }

  async signinWithEmail(email, password) {
    try {
      await signin(email, password)
        .then((res) => {
          auth().onAuthStateChanged((user) => {
            if (user) {
              this.gotoChat();
            } else {
              console.log("error>>", user);
            }
          });
        })
        .catch();
    } catch (error) {
      this.setState({ error: error.message });
      var errorObj = {
        component: 'ChatList',
        method: 'signInWithEmail',
        error: error
      }
      logError(errorObj);
    }
  }


  handleOnSearch = (e) => {
    let evalue = typeof (e);
    console.log("e::", evalue)
    if (evalue == "string") {
      this.state.applicantusername = e;
    }
    // let topicList = _.cloneDeep(this.state.orignalList);
    // let filtered = [];
    // filtered = topicList.filter(function (str) {
    //   return ((str.id + '').indexOf(e) !== -1 || removeSpacetoLowerCase(str.nickName + '').indexOf(removeSpacetoLowerCase(e)) !== -1);
    // });
    // if (e.length == 0) {
    //   filtered = _.cloneDeep(this.state.orignalList);
    // }
    // this.setState({
    //   list: filtered,
    // });
    if (e.length == 0) {
      this.setState({
        list: this.state.orignalList,
      })
    }
    if (e.length >= 3) {
      this.handlenewsearch();
    }
  };

  handlenewsearch() {
    let searcharr = [];
    let searchparams = {
      communityId: this.props.communityuid,
      userId: parseInt(this.state.applicantusername) ? parseInt(this.state.applicantusername) : null,
      username: parseInt(this.state.applicantusername) ? null : this.state.applicantusername,
    };
    var userid = getLsData("obj").userId;
    console.log("searchparams::", searchparams)
    Services.searchUserByName(searchparams).then((res) => {
      console.log("res::", res)
      try {
        if (res.data.status == 200 && res.data.data) {
          res.data.data.map((applicant) => {
            if (applicant.isactive && applicant.id != userid) {
              searcharr.push(applicant);
            }
            // console.log("searchList::", this.state.searchlist)
          });
          this.setState({
            list: searcharr,
            showloadmore: false
          });
        }
      } catch (err) {
        console.log("Error::", err);
        var errorObj = {
          component: 'ChatList',
          method: 'handlenewsearch',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  cancelSearch(e) {
    try {
      this.setState({
        list: this.state.orignalList,
        showloadmore: true
      });
    } catch (err) {
      console.log(err)
    }
  }

  cancelGroupSearch(e) {
    try {
      this.setState({
        list: this.state.orignalgroupList,
      });
    } catch (err) {
      console.log(err)
    }
  }

  handleGroupOnSearch = (e) => {
    try {
      let topicList = _.cloneDeep(this.state.list);
      console.log("topiclist", topicList)
      let filtered = [];
      filtered = topicList.filter(function (str) {
        let finalstring = str.title;
        return (
          (removeSpacetoLowerCase(finalstring)).indexOf(
            removeSpacetoLowerCase(e)
          ) !== -1
        );
      });
      console.log("filtered::", filtered);

      if (e.length == 0) {
        filtered = _.cloneDeep(this.state.orignalgroupList);
      }

      this.setState({
        list: filtered,
      });
    } catch (err) {
      console.log(err)
      var errorObj = {
        component: 'ChatList',
        method: 'handleGroupOnSearch',
        error: err
      }
      logError(errorObj);
    }
  };

  render() {
    const { t } = this.props;
    const { classes, theme } = this.props;
    var groupClassName = "getinfotabsmaindiv";
    const { templateID } = this.props;
    if (templateID == 1) {
      if (this.props.compChatType == "peer") {
        groupClassName = "getinfotabsmaindiv peerchattabmaindiv";
      } else {
        groupClassName = "getinfotabsmaindiv"
      }
    } else if (this.props.compChatType == "peer") {
      groupClassName = "peer-list"
    } else {
      groupClassName = "group-list"
    }

    var compcolor = getLsData('componentbgcolor')
    if (this.props.compChatType == "") {
      return null;
    }

    //console.log(this.state.list,auth().currentUser)
    // if(this.state.list.length == 1 && auth().currentUser != null) {
    //    return <Redirect to={{
    //     pathname: "/layout/chatwindow",
    //     state: {
    //       applicant: this.state.list[0],
    //       userObj: auth().currentUser,
    //       chatType: this.props.compChatType,
    //     },
    //   }} 
    //   />;
    // } else if (this.state.list.length == 1 && auth().currentUser == null){
    //   this.gotoChat(auth().currentUser)
    // }


    return (
      <div
        className={groupClassName}
      >
        {/* {this.state.isLoading ? (
          <Loader isLoading={this.state.isLoading} />
        ) : ( */}
        <>
          {navigator.onLine == true && this.props.compChatType == "peer" ? (
            <>
              <Grid container spacing={2} className="menuholder searchbardiv chatpage">
                <Grid item xs={12}>
                  <SearchBar
                    placeholder={t('Search anything here')}
                    className="homesearchbardiv"
                    onChange={(e) => this.handleOnSearch(e)}
                    onCancelSearch={(e) => this.cancelSearch(e)}
                  />
                </Grid>
                {/* <Grid item xs={3}>
                <Button
                      type="submit"
                      variant="contained"
                      className = "gobutton"
                      onClick={() => this.handlenewsearch()}
                      disableElevation
                    >
                        {t('Go')}
                    </Button>
                </Grid> */}
                {/* <Grid item xs={2} onClick={() => this.handlenewsearch()} className="d-flex align-iteme-center">
            <SearchIcon></SearchIcon>
          </Grid> */}
              </Grid>

            </>
          ) : (
            <Grid container spacing={2} className="menuholder searchbardiv chatpage">
              <Grid item xs={12}>
                <SearchBar
                  placeholder={t('Search anything here')}
                  className="homesearchbardiv"
                  onChange={(e) => this.handleGroupOnSearch(e)}
                  onCancelSearch={(e) => this.cancelGroupSearch(e)}
                />
              </Grid>
            </Grid>
          )

          }
          {navigator.onLine == true && this.state.list &&
            this.state.list.map((rowObj) => {
              return (
                <ChatMenuList
                  key={rowObj.id}
                  chatType={this.props.compChatType}
                  rowObj={rowObj}
                  openChat={(rowObj) => this.openChat(rowObj)}
                />
              );
            })
          }
          {
            (this.props.compChatType == "peer" && this.state.showloadmore ? (
              <div className="text-center">
                <Button
                  // style={{ borderColor: compcolor }}
                  type="submit"
                  variant="contained"
                  // color = "primary"
                  className="loadmore"
                  onClick={() => this.loadMore()}
                  disableElevation
                >
                  {t('Load more')}
                </Button>
              </div>
            ) : ('')
            )
          }
          {
            this.props.compChatType == "group" ?
              <>
              </> : ""
          }
          {this.state && this.state.list && this.state.list.length == 0 ? navigator.onLine == false ?
            (
              <div className="no-internet" onClick={this.syncOnlineData}>
                <div className="offline-icon"><WifiOffIcon /></div>
                <div className="offline-desc">{t("You are in offline mode")}</div>
              </div>
            ) : (
              // <strong><p>{t('No Data Found')}</p></strong>
              <></>
              // <Loader isLoading={true} />
            ) : (this.props.compChatType == "peer" && this.state.showloadmore ? (
              <div className="text-center">
                {/* <Button
                      // style={{ borderColor: compcolor }}
                      type="submit"
                      variant="contained"
                      // color = "primary"
                      className = "loadmore"
                      onClick={() => this.loadMore()}
                      disableElevation
                    >
                        {t('Load more')}
                    </Button> */}
              </div>
            ) : ('')
          )
          }
        </>
        {/* )} */}
        <DialogBox
          open={this.state.open}
          closeDialog={() => this.closeDialog(false)}
          buttonClick={() => this.buttonClick()}
        />

        <DialogBoxUseAuth
          open={this.state.openAuth}
          closeDialog={() => this.closeDialogAuth(false)}
          buttonClick={() => this.closeDialogAuth(false)}
        />
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    userobj: storeState.userDetail,
    chatConfig: storeState.chatConfig,
    fbuserObj: storeState.fbuserObj,
    componentbgcolor: storeState.componentbgcolor,
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
  };
};

const transChatList = withTranslation()(ChatList);
const ThemeChatList = withTheme(transChatList);
const FinalThemeChatList = withStyles(useStyles)(ThemeChatList);
const routeChatList = withRouter(FinalThemeChatList);
export default connect(mapStateToProps, { setFirebaseUserDetail })(
  routeChatList
);