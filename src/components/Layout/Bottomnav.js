import React from "react";
import { connect } from "react-redux";
import AppBar from "@material-ui/core/AppBar";
import Toolbar from "@material-ui/core/Toolbar";
import Typography from "@material-ui/core/Typography";
import IconButton from "@material-ui/core/IconButton";
import MenuIcon from "@material-ui/icons/Menu";
import InfoIcon from '@material-ui/icons/Info';
import MoreVertIcon from '@material-ui/icons/MoreVert';
import { withTranslation, Trans } from "react-i18next";
import Popover from '@material-ui/core/Popover';
import Button from '@material-ui/core/Button';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import Grid from '@material-ui/core/Grid';
import imgUrl from '../../assets/images/imageUrl.js';
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";
import SwipeableDrawer from '@material-ui/core/SwipeableDrawer';
import List from '@material-ui/core/List';
import swal from "sweetalert";

import {
  Link,
  withRouter
} from "react-router-dom";
import {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
  setcomponentbgcolor
} from "../../redux/actions/appActions";
import { logError } from "../../helpers/auth.js";
import OffileDb from "../../config/pouchDB.js";

var count = 0
var temp1popupmenu = []
class BottomAppBar extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      open: false,
      checked: false,
      isSettingSelected: false,
      anchorEl: null,
      disabled: false,
      toggleDrawer: false,
      // menuiconobj: {
      //   1: { id: 1, backgrond: "greenbg", icon: <GavelIcon /> },
      //   2: { id: 2, backgrond: "redbg", icon: <RoomIcon /> },
      //   3: { id: 3, backgrond: "bluebg", icon: <DescriptionIcon /> },
      //   4: { id: 4, backgrond: "yellowbg", icon: <QuestionAnswerIcon /> },
      //   5: { id: 5, backgrond: "blackbg", icon: <QuestionAnswerIcon /> },
      //   6: { id: 6, backgrond: "greenbg", icon: <ScheduleIcon /> },
      //   7: { id: 7, backgrond: "brownbg", icon: <ScheduleIcon /> },
      //   10: { id: 10, backgrond: "orangebg", icon: <ListAltIcon /> },
      //   28: { id: 28, backgrond: "yellowbg", icon: <HelpIcon /> },
      //   51: { id: 51, backgrond: "bluebg", icon: <DescriptionIcon /> },
      // },
      menuList:
        getLsData("menuList") != null
          ? getLsData("menuList")
          : [],
      settingsIcon: '',
    };


  }

  async componentDidMount() {
    if (this.props.location.pathname == "/layout/settings") {
      this.setState({
        isSettingSelected: true,
      })
    }
    console.log("bottomnav mount", this.props)
    if (getLsData("menuList")) {

      var mainarr = []
      // // let settingsIcon = ''
      // let settingicon = imgUrl.settings
      getLsData("menuList").map((menu, i) => {
        // if ((getLsData('adminobj') && menu.path != "peerchat") || (!getLsData('adminobj'))) {
        if (menu.visible && menu.isactive && menu.path != "settings") {
          // menuContent.push(this.mountMenu(menu, menuiconobj));
          mainarr.push(menu)
        } else if (menu.path == "information") {
          menu.childs.map((submenu) => {
            if (submenu.visible && submenu.isactive) {
              mainarr.push(submenu)
              // menuContent.push(this.mountMenu(submenu, menuiconobj));
            }
          });
        }
        // if (menu && menu.path == "settings") {
        //   settingsIcon = this.getMenuIcon(menu);
        //   console.log("settingsIcon", settingsIcon);
        // }
      });

      this.setState({
        menuList: mainarr
      })

    }
  }

  handleClickSetting(menuobj) {
    this.setState({
      isSettingSelected: true,
    })
    setLsData('componentbgcolor', menuobj.state.componentbgcolor)
    this.props.setcomponentbgcolor(menuobj.state.componentbgcolor)
    this.props.setBottomNavComponentObject({});
    this.props.partialSetSelectedComponentObject(menuobj.state);
    this.handlpopupClose()
    this.props.history.replace({
      pathname: menuobj.pathname,
      state: {},
    });
  }

  handleRedirect() {
    var that = this
    var ele
    if (window.location.hash.toLocaleLowerCase().includes('info')) {
      ele = this.state.menuList.filter((m) => m.path == "getknowledgeable")
    } else {
      ele = this.state.menuList.filter((m) => window.location.hash.toLocaleLowerCase().includes(m.path))
    }

    var ind = this.state.menuList.indexOf(ele[0])
    console.log("menuobj", this.state.menuList, ele, ind)
    if (this.state.menuList.indexOf(ele[0]) < 4 && window.location.hash != "#/layout/") {
      var newarr
      if (window.location.hash.toLocaleLowerCase().includes('info')) {
        newarr = this.state.menuList.filter((m) => m.path != "getknowledgeable")
      } else {
        newarr = this.state.menuList.filter((m) => !window.location.hash.toLocaleLowerCase().includes(m.path))
      }
      newarr.push(ele[0])
      console.log("menuobj456", newarr)
      that.setState({
        menuList: newarr
      })
    }
  }

  handleClick(menuobj, e, redirectionPage) {
    var that = this;
    const { t } = that.props;
    var componentIdToHideMaster = getLsData("componentIdToHideMaster");
    if (!getLsData("regiscomplete")) {
      var showHybridItem = componentIdToHideMaster.filter(function (ele) {
        if (ele == menuobj.state.id) {
          return true
        }
      })
      if (showHybridItem.length > 0) {
        swal({
          title: t("Kindly fill in your profile details"),
          icon: "warning",
          button: t("Ok"),
        }).then((val) => {
          this.props.history.push({
            pathname: "/layout/UserProfile",
            state: {
              redirectionPage: redirectionPage
            }
          });
        });
        this.handlpopupClose();
        return false;
      }
    } else if (menuobj.state.blocked) {
      swal({
        text: t("Apologies! This service is not available at your location at the moment. We would soon extend our services. Thank you. You may use our survey to provide your feedback"),
        icon: "error",
        button: t("Ok"),
      })
      return false;
    }
    try {
      console.log("this.state.menuList", this.state.menuList)
      var ele = this.state.menuList.filter((m) => m?.componentId == menuobj.state.id)
      var ind = this.state.menuList.indexOf(ele[0])
      console.log("menuobj", menuobj, this.state.menuList, ele, ind)
      if (this.state.menuList.indexOf(ele[0]) < 4 && menuobj.pathname != "/layout/") {
        var newarr = this.state.menuList.filter((m) => m?.componentId != menuobj.state.id)
        newarr.push(ele[0])
        console.log("menuobj123", newarr)
        that.setState({
          menuList: newarr
        })
      }

      this.setState({
        toggleDrawer: false
      })
      if (e) { e.preventDefault() }
      var self = this;
      console.log("footer menuobj::", menuobj, this.state.disabled);
      if (this.state.disabled) {
        return;
      }
      this.setState({ disabled: true });
      setTimeout(function () { self.setState({ disabled: false }); }, 1500);

      if (window.location.hash != `#${menuobj.pathname}`) {
        this.setState({
          isSettingSelected: false
        })
        if (!navigator.onLine && (menuobj.state.id == 25 || menuobj.state.id == 22)) {
          // swal({
          //   title: t("You are currently offline."),
          //   icon: "error",
          //   button: t("Ok"),
          // })
          setLsData('componentbgcolor', menuobj.state.componentbgcolor)
          if (!navigator.onLine && (menuobj.state.id == 25)) {
            this.props.history.push("/layout/peerchat");
          } else if (!navigator.onLine && (menuobj.state.id == 22)) {
            this.props.history.push("/layout/nearme");
          }
        } else {
          if (window.cordova && menuobj.pathname == "/layout/nearme") {
            setLsData('componentbgcolor', menuobj.state.componentbgcolor)
            this.props.setcomponentbgcolor(menuobj.state.componentbgcolor)
            this.props.setBottomNavComponentObject(menuobj.state);
            this.props.partialSetSelectedComponentObject(menuobj.state);
            this.handlpopupClose()
            this.props.history.push({
              pathname: menuobj.pathname,
              state: menuobj.state,
            });
          } else if (menuobj.pathname == "/layout/getknowledgeable" || menuobj.pathname == '/layout/knowyourrights') {
            // setLsData('componentbgcolor', menuobj.state.componentbgcolor)
            // this.props.setcomponentbgcolor(menuobj.state.componentbgcolor)
            // this.props.setBottomNavComponentObject(menuobj.state);
            // this.props.partialSetSelectedComponentObject(menuobj.state);
            this.handlpopupClose()
            this.props.history.push({
              pathname: '/layout/information',
              state: menuobj.state,
              value: menuobj.pathname == "/layout/getknowledgeable" ? 1 : 0
            });
          }
          else if (menuobj.pathname == "/layout/information") {
            // setLsData('componentbgcolor', menuobj.state.componentbgcolor)
            // this.props.setcomponentbgcolor(menuobj.state.componentbgcolor)
            // this.props.setBottomNavComponentObject(menuobj.state);
            // this.props.partialSetSelectedComponentObject(menuobj.state);
            this.handlpopupClose()
            var cmshistroy = getLsData('cmshistroy');
            console.log("cmshistory", cmshistroy, typeof cmshistroy, cmshistroy == [])
            cmshistroy != null ? cmshistroy.push({
              pathname: '/layout/information',
              state: menuobj.state,
            }) : cmshistroy = [{
              pathname: '/layout/information',
              state: menuobj.state,
            }]
            setLsData("cmshistroy", cmshistroy)
            this.props.history.push({
              pathname: '/layout/information',
              state: menuobj.state,
            });
          }
          else {
            // this.props.setSelectedComponentObject(menuobj.state);
            setLsData('componentbgcolor', menuobj.state.componentbgcolor)
            this.props.setcomponentbgcolor(menuobj.state.componentbgcolor)
            this.props.setBottomNavComponentObject(menuobj.state);
            this.props.partialSetSelectedComponentObject(menuobj.state);
            this.handlpopupClose()
            this.props.history.push({
              pathname: menuobj.pathname,
              state: menuobj.state,
            });
          }
        }
      }
    } catch (err) {
      console.log("error::", err);
      var errorObj = {
        component: 'Bottomnav',
        method: 'handleClick',
        error: err
      }
      logError(errorObj);
    }
  }

  mountMenu(menu, menuiconobj) {
    const { templateID } = this.props;
    if (templateID == 1) {
      return this.tempalte1Menu(menu, menuiconobj)
    } if (templateID == 2) {
      return this.tempalte1Menu(menu, menuiconobj)
    }
  }


  tempalte2Menu(menu, menuiconobj) {
    let menuContent = [];
    let menustr = menu.name.replace(/\s/g, '');
    let activeclass = this.props.history.location.pathname.includes(menu.path) ? "active" + menustr : "";
    if (this.props.history.location.pathname.includes('chatwindow') && menu.path == "peerchat") {
      activeclass = "active" + menustr;
    } else if (this.props.history.location.pathname.includes('ServiceForm') && menu.path == "services") {
      activeclass = "active" + menustr;
    }
    if (getLsData('adminobj')) {
      if (menu.path != "survey") {
        if (menu.layout != null) {

          let menuicon = this.getMenuIcon(menu)
          menuContent.push(
            <a
              // className={ this.props.selectedBottomComponentObj.id == menu.componentId ? "active" + menustr : ""}
              className={activeclass}
              key={menu.id}
              name={menu.name}
              onClick={(e) =>
                this.handleClick({
                  pathname: `/layout/${menu.path}`,
                  state: {
                    name: menu.name,
                    id: menu.componentId,
                    componentbgcolor: menu.layout.componentbgcolor,
                  },
                }, e)
              }
            >
              <IconButton color="inherit">
                {
                  menuicon
                }
              </IconButton>
            </a>
          );
        }
      }
    }
    else {
      if (menu.layout != null) {
        let menuicon = this.getMenuIcon(menu)
        menuContent.push(
          <a
            // className={this.props.selectedBottomComponentObj.id == menu.componentId ? "active" + menustr : ""}
            className={activeclass}
            key={menu.id}
            name={menu.name}
            onClick={() =>
              this.handleClick({
                pathname: `/layout/${menu.path}`,
                state: {
                  name: menu.name,
                  id: menu.componentId,
                  componentbgcolor: menu.layout.componentbgcolor,
                },
              })
            }
          >
            <IconButton color="inherit">
              {
                menuicon
              }
            </IconButton>
          </a>
        );
      }
    }
    return menuContent;
  }

  tempalte1Menu(menu, menuiconobj) {

    const { t } = this.props;
    let menuContent = [];
    if (getLsData('adminobj')) {
      if (menu.path != "survey") {
        if (count < 3 && menu.layout != null) {
          let menuicon = this.getMenuIcon(menu)
          let name = menu.label;
          menuContent.push(
            <Grid item xs={4} >
              <a
                className={
                  this.props.selectedBottomComponentObj.id == menu.componentId ? "active" : ""
                }
                key={menu.id}
                name={menu.name}
                onClick={() =>
                  this.handleClick({
                    pathname: `/layout/${menu.path}`,
                    state: {
                      name: menu.name,
                      id: menu.componentId,
                      componentbgcolor: menu.layout.componentbgcolor,
                      blocked: menu.blocked
                    },
                  })
                }
              >
                <p className="zero vertical-align-center">
                  {menuicon}
                </p>
                {/* <p className="zero vertical-align-center">{t(name)}</p> */}
              </a>
            </Grid>
          );
          count++;
        } else if (menu.layout != null) {
          // var spliurtl = menu.icon.split("://")
          // let myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
          let menuicon = this.getMenuIcon(menu)
          let name = menu.label;
          temp1popupmenu.push(
            <a
              className={
                this.props.selectedBottomComponentObj.id == menu.componentId ? "active" : ""
              }
              key={menu.id}
              name={menu.name}
              onClick={() =>
                this.handleClick({
                  pathname: `/layout/${menu.path}`,
                  state: {
                    name: menu.name,
                    id: menu.componentId,
                    componentbgcolor: menu.layout.componentbgcolor,
                  },
                })
              }
            >
              <ListItem button >
                <ListItemIcon>  {menuicon}</ListItemIcon>
                <Trans> <ListItemText primary={t(name)} /></Trans>
              </ListItem>
            </a>
          );
          count++;
        }
      }
    }
    else {
      if (count < 3 && menu.layout != null) {
        // var spliurtl = menu.icon.split("://")
        // let myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
        let menuicon = this.getMenuIcon(menu)
        let name = menu.label;
        menuContent.push(
          <Grid item xs={4} >
            <a
              className={
                menu.blocked ? "disabled" : this.props.selectedBottomComponentObj.id == menu.componentId ? "active" : ""
              }
              key={menu.id}
              name={menu.name}
              onClick={() =>
                this.handleClick({
                  pathname: `/layout/${menu.path}`,
                  state: {
                    name: menu.name,
                    id: menu.componentId,
                    componentbgcolor: menu.layout.componentbgcolor,
                    blocked: menu.blocked
                  },
                })
              }
            >
              <p className="zero vertical-align-center">
                {menuicon}
              </p>
              {/* <p className="zero vertical-align-center">{t(name)}</p> */}
            </a>
          </Grid>
        );
        count++;
      } else if (menu.layout != null) {
        // var spliurtl = menu.icon.split("://")
        // let myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
        let menuicon = this.getMenuIcon(menu)
        let name = menu.label;
        temp1popupmenu.push(
          <a
            className={
              menu.blocked ? "disabled" : this.props.selectedBottomComponentObj.id == menu.componentId ? "active" : ""
            }
            key={menu.id}
            name={menu.name}
            onClick={() =>
              this.handleClick({
                pathname: `/layout/${menu.path}`,
                state: {
                  name: menu.name,
                  id: menu.componentId,
                  componentbgcolor: menu.layout.componentbgcolor,
                  blocked: menu.blocked
                },
              })
            }
          >
            <ListItem button >
              <ListItemIcon>  {menuicon}</ListItemIcon>
              <Trans> <ListItemText primary={t(name)} /></Trans>
            </ListItem>
          </a>
        );
        count++;
      }
    }
    return menuContent;
  }

  getMenuIcon(menu) {
    //console.log("getMenuIcon", menu);
    if (0) {
      return <i className={"demo-icon " + menu.className}></i>
    } else if (menu.icon != "") {
      let myUrl = this.getHttpsUrl(menu.icon);
      return <img className="img-fluid" src={myUrl} />
    } else {
      return <InfoIcon />
    }
  }

  getHttpsUrl(iconurl) {
    var spliurtl = iconurl.split("://")
    let myUrl = null;
    if (spliurtl) {
      myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
    }
    return myUrl;
  }


  handlpopupClick = (event) => {
    this.setState({ anchorEl: event.currentTarget })
  };

  handlpopupClose = () => {
    this.setState({ anchorEl: null })
  };


  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    let list = this.props.menuContent ? this.props.menuContent : getLsData("menuList");
    let menuiconobj = this.state.menuiconobj;
    var menuContent = [];
    const open = Boolean(this.state.anchorEl);
    const id = open ? 'simple-popover' : undefined;
    count = 0;
    temp1popupmenu = []
    var healthworkerflag = getLsData('healthworkerflag');
    var that = this;
    var mainarr = this.props.menuContent ? this.props.menuContent : getLsData("menuList");

    var componentToHide = getLsData("componentIdToHide");
    list.filter(function (e) {
      if (that?.props?.componentIdToHide) {
        that.props.componentIdToHide.filter(function (ele) {
          if (e.componentId == ele) {
            e.blocked = true;
          }
        })
      } else {
        if (componentToHide) {
          componentToHide.filter(function (ele) {
            if (e.componentId == ele) {
              e.blocked = true;
            }
          })
        }
      }
    })
    mainarr = mainarr.filter(function (e) {

      // hybrid component to be hidden in bottom nav
      if (that?.props?.componentIdToHide) {
        that.props.componentIdToHide.filter(function (ele) {
          if (e.componentId == ele) {
            // e.isactive = false;
            e.blocked = true;
          }
        })
      } else {
        if (componentToHide) {
          componentToHide.filter(function (ele) {
            if (e.componentId == ele) {
              // e.isactive = false;
              e.blocked = true;
            }
          })
        }
      }

      if (healthworkerflag != true) {
        return e.visible && e.isactive && (e.path != 'inbox') || (e.path == "information" && e.childs.filter(function (sub) {
          return sub.visible && sub.isactive
        }))
      } else {
        return ((e.visible && e.isactive) || (e.path == "information" && e.childs.filter(function (sub) {
          return sub.visible && sub.isactive
        })))
      }
    })
    var flatMenu = [];
    var moreMenu = [];
    flatMenu.push('/layout/' + mainarr[0].path);
    flatMenu.push('/layout/' + mainarr[1].path);
    mainarr.slice(2, mainarr.length).map(i => {
      moreMenu.push('/layout/' + i.path);
    })

    // let settingsIcon = ''
    let settingicon = imgUrl.settings
    if (templateID == 2) {
      list.map((menu, i) => {
        if (menu.visible && menu.isactive && menu.path != "settings") {
          if (menu.path == "inbox" && !(getLsData('healthworkerflag'))) {
            return
          } else {
            menuContent.push(this.mountMenu(menu, menuiconobj));
            mainarr.push(menu)
          }
        } else if (menu.path == "information") {
          menu.childs.map((submenu) => {
            if (submenu.visible && submenu.isactive) {
              mainarr.push(submenu)
              menuContent.push(this.mountMenu(submenu, menuiconobj));
            }
          });
        }
      });
    }
    var compcolor = window.location.hash == "#/layout/Notifications" ? "#009596" : getLsData('componentbgcolor');
    let colorStyles = templateID == 2 ? { background: compcolor } : {};
    return (
      <React.Fragment>
        <AppBar position="fixed" color="#fff" className={templateID == 2 ? 'botnavmainholder' : 'botnavmainholder'} >
          <Toolbar className={templateID == 2 ? 'bottom-navigation-menu' : ''} style={{ overflowX: 'scroll' }}>
            {/* {
              templateID == 1 ? (
                <Grid container spacing={3} className="gridcontainer botnavinnerholder">{menuContent}</Grid>
              ) : (menuContent)
            } */}
            {
              templateID == 1 ? (<div className="bottommenudiv">
                <Grid container spacing={2} className="gridcontainer">
                  <div className=" w-100">
                    <Grid container spacing={2} className="gridcontainer menuholder">
                      <Grid item xs onClick={() =>
                        this.handleClick({
                          pathname: `/layout/`,
                          state: {
                            name: '',
                            id: '',
                            componentbgcolor: '',
                          },
                        })
                      }>
                        <img className={this.props.history.location.pathname == '/layout/' || getLsData('onHomepage') == true ? "bottomnavimg active" : "bottomnavimg"} src={imgUrl.homeiconblack} />
                        <a className={this.props.history.location.pathname == '/layout/' || getLsData('onHomepage') == true ? "botmenulink active" : "botmenulink"}>{t("Home")}</a>
                      </Grid>
                      {mainarr && mainarr?.slice(0, 2).map((i, index) => {
                        return <Grid item xs className={i.blocked ? 'disabled' : ''} onClick={() =>
                          this.handleClick({
                            pathname: `/layout/${i.path}`,
                            state: {
                              name: i.name,
                              id: i.componentId,
                              componentbgcolor: i.layout.componentbgcolor,
                              blocked: i.blocked
                            },
                          })
                        }>
                          <img className={(mainarr && mainarr?.slice(0, 2) && this.props.history.location.pathname == `/layout/${i.path}` && flatMenu[index].indexOf(this.props.history.location.pathname) != -1) ? "bottomnavimg active" : "bottomnavimg"} src={i.icon} />
                          <a className={(mainarr && mainarr?.slice(0, 2) && this.props.history.location.pathname == `/layout/${i.path}` && flatMenu[index].indexOf(this.props.history.location.pathname) != -1) ? "botmenulink active" : "botmenulink"}>{t(i.name)}</a>

                        </Grid>
                      })}

                      <Grid item xs onClick={() => { this.setState({ toggleDrawer: true }) }}>
                        <img className={(mainarr && mainarr?.slice(2, mainarr.length) && moreMenu.indexOf(this.props.history.location.pathname) != -1) ? "bottomnavimg active" : "bottomnavimg"} src={imgUrl.moreicon} />
                        <a className={(mainarr && mainarr?.slice(2, mainarr.length) && moreMenu.indexOf(this.props.history.location.pathname) != -1) ? "botmenulink active" : "botmenulink"}>{t('More')}</a>
                      </Grid>
                      {/* <Grid item xs> */}
                      <SwipeableDrawer
                        anchor={"bottom"}
                        open={this.state.toggleDrawer}
                        onClose={() => this.setState({ toggleDrawer: false })}
                        onOpen={() => this.setState({ toggleDrawer: true })}
                        className="bottommenudrawer"
                      >
                        <List component="nav" aria-label="main mailbox folders">
                          {mainarr && mainarr?.slice(2, mainarr.length).map(i => {
                            if (i.isactive) {
                              return <ListItem button className={i.blocked ? 'disabled' : ''} onClick={() =>
                                this.handleClick({
                                  pathname: `/layout/${i.path}`,
                                  state: {
                                    name: i.name,
                                    id: i.componentId,
                                    componentbgcolor: i.layout.componentbgcolor,
                                    blocked: i.blocked
                                  },
                                })
                              }>
                                <ListItemIcon>
                                  <img className={(mainarr && mainarr?.slice(2, mainarr.length) && this.props.history.location.pathname == `/layout/${i.path}` && moreMenu.indexOf(this.props.history.location.pathname) != -1) ? "swipeimg bottomnavimg active" : "swipeimg bottomnavimg"} src={i.icon} />
                                </ListItemIcon>
                                <ListItemText className={(mainarr && mainarr?.slice(2, mainarr.length) && this.props.history.location.pathname == `/layout/${i.path}` && moreMenu.indexOf(this.props.history.location.pathname) != -1) ? "botmenuname bottomnavimg active" : "botmenuname bottomnavimg"} primary={t(i.name)} />
                              </ListItem>
                            }
                          })}
                        </List>
                      </SwipeableDrawer>

                      {/* </Grid> */}
                    </Grid>

                  </div>
                </Grid>
              </div>) : (
                <>
                  <Grid container spacing={3} className="gridcontainer botnavinnerholder">{menuContent}</Grid>
                  <div>
                    <Button
                      aria-describedby={id}
                      className="text-capitalize moremenu" variant="contained"
                      onClick={this.handlpopupClick}>
                      <MoreVertIcon />

                    </Button>
                    <Popover
                      id={id}
                      open={open}
                      anchorEl={this.state.anchorEl}
                      onClose={this.handlpopupClose}
                      anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'left',
                      }}
                      transformOrigin={{
                        vertical: 'bottom',
                        horizontal: 'center',
                      }}
                      className="bottonnavPopup"
                    >
                      <Typography>
                        {temp1popupmenu}
                        <Link className={this.state.isSettingSelected ? "active" : ""}
                          onClick={() =>
                            this.handleClickSetting({
                              pathname: `/layout/settings`,
                              state: {
                                name: "settings",
                                componentbgcolor: "#009596",
                              },
                            })
                          }
                        >
                          <ListItem button >
                            <ListItemIcon> <i className="demo-icon icon-settings" src={settingicon}></i></ListItemIcon>
                            {/* <ListItemIcon>{settingsIcon}</ListItemIcon> */}
                            <Trans> <ListItemText primary={t('Settings')} /></Trans>
                          </ListItem>
                        </Link>
                      </Typography>
                    </Popover>
                  </div>
                </>
              )
            }
            {/* {
              templateID == 2 ? (
                <Link className={this.state.isSettingSelected ? "active" : ""}
                  onClick={() =>
                    this.handleClickSetting({
                      pathname: `/layout/settings`,
                      state: {
                        name: "settings",
                        componentbgcolor: "#009596",
                      },
                    })
                  }
                >
                  <IconButton edge="end" color="inherit">
                    <MenuIcon />
                  </IconButton>
                </Link>) : (
                <div>
                  <Button
                    aria-describedby={id}
                    className="text-capitalize moremenu" variant="contained"
                    onClick={this.handlpopupClick}>
                    <MoreVertIcon />

                  </Button>
                  <Popover
                    id={id}
                    open={open}
                    anchorEl={this.state.anchorEl}
                    onClose={this.handlpopupClose}
                    anchorOrigin={{
                      vertical: 'top',
                      horizontal: 'left',
                    }}
                    transformOrigin={{
                      vertical: 'bottom',
                      horizontal: 'center',
                    }}
                    className="bottonnavPopup"
                  >
                    <Typography>
                      {temp1popupmenu}
                      <Link className={this.state.isSettingSelected ? "active" : ""}
                        onClick={() =>
                          this.handleClickSetting({
                            pathname: `/layout/settings`,
                            state: {
                              name: "settings",
                              componentbgcolor: "#009596",
                            },
                          })
                        }
                      >
                        <ListItem button >
                          <ListItemIcon> <i className="demo-icon icon-settings" src={settingicon}></i></ListItemIcon>
                          <ListItemIcon>{settingsIcon}</ListItemIcon>
                          <Trans> <ListItemText primary={t('Settings')} /></Trans>
                        </ListItem>
                      </Link>
                    </Typography>
                  </Popover>
                </div>
              )
            } */}
          </Toolbar>
        </AppBar>
      </React.Fragment>
    );
  }
}

// export default BottomAppBar;

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: storeState.componentObj,
    selectedBottomComponentObj: storeState.bottomComponentObj,
    componentbgcolor: storeState.componentbgcolor
  };
};

const TranslationBottomAppBar = withTranslation()(BottomAppBar);
const FinalBottomAppBar = withRouter(TranslationBottomAppBar);

export default connect(mapStateToProps, {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
  setcomponentbgcolor
})(FinalBottomAppBar);